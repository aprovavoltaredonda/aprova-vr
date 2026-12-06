'use strict';
const path = require('node:path');
const express = require('express');
const config = require('./src/config');
const db = require('./src/db');
const content = require('./src/content');
const crawler = require('./src/crawler');
const editais = require('./src/editais');
const estudo = require('./src/estudo');
const llm = require('./src/llm');
const gerador = require('./src/gerador');
const importador = require('./src/importador');

function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '3mb' }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'");
    next();
  });

  const api = express.Router();

  // Perfil anônimo: um id aleatório guardado no navegador identifica o progresso de cada pessoa.
  const perfil = (req) => {
    const p = String(req.get('X-Perfil') || '');
    if (!/^[A-Za-z0-9-]{8,64}$/.test(p)) throw Object.assign(new Error('Perfil ausente'), { status: 400 });
    return p;
  };

  const ehLocal = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  const admin = (req, res, next) => {
    if (config.adminToken ? req.get('X-Admin-Token') === config.adminToken : ehLocal(req)) return next();
    res.status(401).json({ erro: config.adminToken ? 'Token de administração inválido' : 'Administração liberada só no próprio computador (defina ADMIN_TOKEN para acesso remoto)' });
  };

  const nomesConcurso = () => Object.fromEntries(content.get().concursos.map((c) => [c.id, c.sigla]));
  // Só o que anuncia concurso (edital publicado ou previsto). Itens sem data que entraram no histórico na primeira
  // leitura de uma fonte ficam de fora, porque não dá para saber se são recentes.
  const VISIVEL = "i.assunto IN ('edital', 'previsao') AND (i.data_pub IS NOT NULL OR i.lido = 0)";
  const RECENTE = "COALESCE(i.data_pub, i.criado_em) >= datetime('now', '-365 day')";
  const EDITAL_DO_ITEM = '(SELECT e.id FROM editais e WHERE e.url = i.url OR e.item_id = i.id ORDER BY e.id DESC LIMIT 1) edital_id';
  const CAMPOS_ITEM = `i.id, i.titulo, i.url, i.resumo, i.contexto, i.concurso_id, i.tipo, i.assunto, i.data_pub, i.criado_em, i.lido, ${EDITAL_DO_ITEM}`;

  // ---------- painel ----------
  api.get('/resumo', (req, res) => {
    const d = db.get();
    const p = perfil(req);
    const c = content.get();
    const ultimos = d.prepare(`SELECT ${CAMPOS_ITEM} FROM itens i
      WHERE i.relevancia >= 2 AND ${VISIVEL} AND ${RECENTE} ORDER BY COALESCE(i.data_pub, i.criado_em) DESC LIMIT 10`).all();
    const porConcurso = Object.fromEntries(d.prepare(`SELECT i.concurso_id, COUNT(*) n, MAX(i.criado_em) ultimo FROM itens i WHERE ${VISIVEL} GROUP BY i.concurso_id`).all()
      .map((r) => [r.concurso_id, { total: r.n, ultimo: r.ultimo }]));
    const ultimaExec = d.prepare('SELECT * FROM execucoes WHERE fim IS NOT NULL ORDER BY id DESC LIMIT 1').get();
    const dem = estudo.desempenho(p);
    res.json({
      concursos: c.concursos.map((x) => ({ id: x.id, nome: x.nome, sigla: x.sigla, cor: x.cor, situacao: x.situacao, itens: porConcurso[x.id] || { total: 0 } })),
      ultimos,
      crawler: { ...crawler.situacao(), ultima: ultimaExec ? { fim: ultimaExec.fim, novos: ultimaExec.novos, erros: ultimaExec.erros } : null },
      estudo: { total: dem.total, questoes_banco: Object.values(estudo.contagemPorMateria()).reduce((a, b) => a + b.total, 0), secoes_lidas: dem.secoes.length,
        secoes_total: c.materias.reduce((a, m) => a + m.secoes.length, 0) },
    });
  });

  // ---------- concursos ----------
  api.get('/concursos', (req, res) => res.json(content.get().concursos));

  api.get('/concursos/:id', (req, res) => {
    const c = content.get().concursos.find((x) => x.id === req.params.id);
    if (!c) return res.status(404).json({ erro: 'Concurso não encontrado' });
    const d = db.get();
    const eds = d.prepare(`SELECT id, titulo, url, status, paginas, resumo_ia IS NOT NULL tem_ia, criado_em FROM editais WHERE concurso_id = ? ORDER BY id DESC`).all(c.id);
    const itens = d.prepare(`SELECT ${CAMPOS_ITEM} FROM itens i WHERE i.concurso_id = ? AND ${VISIVEL}
      ORDER BY COALESCE(i.data_pub, i.criado_em) DESC, i.id DESC LIMIT 40`).all(c.id);
    const provas = d.prepare(`SELECT i.id, i.titulo, i.url FROM itens i WHERE i.concurso_id = ? AND i.assunto = 'prova' ORDER BY i.id DESC`).all(c.id);
    res.json({ ...c, editais: eds, itens, provas });
  });

  // ---------- novidades ----------
  api.get('/novidades', (req, res) => {
    const d = db.get();
    if (req.query.novos_desde) {
      const n = d.prepare(`SELECT COUNT(*) n FROM itens i WHERE i.lido = 0 AND i.relevancia >= 2 AND ${VISIVEL} AND i.criado_em > ?`).get(String(req.query.novos_desde)).n;
      return res.json({ novos: n });
    }
    const cond = ['i.relevancia >= 1', VISIVEL];
    const args = [];
    if (!req.query.historico) cond.push(RECENTE);
    if (req.query.concurso) { cond.push('i.concurso_id = ?'); args.push(String(req.query.concurso)); }
    if (['edital', 'previsao'].includes(req.query.assunto)) { cond.push('i.assunto = ?'); args.push(req.query.assunto); }
    if (req.query.q) { cond.push('(i.titulo LIKE ? OR i.contexto LIKE ?)'); args.push(`%${req.query.q}%`, `%${req.query.q}%`); }
    const where = cond.join(' AND ');
    const pagina = Math.max(1, Number(req.query.pagina) || 1);
    const total = d.prepare(`SELECT COUNT(*) n FROM itens i WHERE ${where}`).get(...args).n;
    const itens = d.prepare(`SELECT ${CAMPOS_ITEM}, f.nome fonte
      FROM itens i LEFT JOIN fontes f ON f.id = i.fonte_id WHERE ${where}
      ORDER BY COALESCE(i.data_pub, i.criado_em) DESC, i.id DESC LIMIT 30 OFFSET ?`).all(...args, (pagina - 1) * 30);
    // Editais resumidos que vieram de notícia/publicação recente (os de concursos antigos ficam na página do concurso).
    const editaisResumidos = d.prepare(`SELECT DISTINCT e.id, e.titulo, e.concurso_id, e.criado_em FROM editais e
      JOIN itens i ON (i.id = e.item_id OR i.url = e.url) WHERE e.status = 'pronto' AND ${VISIVEL} AND ${RECENTE}
      ${req.query.concurso ? 'AND e.concurso_id = ?' : ''} ORDER BY e.id DESC LIMIT 6`).all(...(req.query.concurso ? [String(req.query.concurso)] : []));
    res.json({ total, pagina, paginas: Math.ceil(total / 30), itens, editais: editaisResumidos, nomes: nomesConcurso() });
  });

  // Botão "Buscar novidades agora": roda o crawler na hora (ou espera a rodada que já está em andamento).
  // Para não deixar ninguém martelar os sites, uma busca manual concluída há menos de 2 minutos é reaproveitada.
  let ultimaBuscaManual = null;
  api.post('/atualizar', async (req, res) => {
    const d = db.get();
    if (ultimaBuscaManual && Date.now() - ultimaBuscaManual.em < 120000 && !crawler.situacao().rodando) {
      return res.json({ ...ultimaBuscaManual.resultado, reaproveitada: true });
    }
    const inicio = d.prepare("SELECT datetime('now') t").get().t;
    const r = await crawler.executar();
    const novidades = d.prepare(`SELECT COUNT(*) n FROM itens i WHERE ${VISIVEL} AND i.lido = 0 AND i.criado_em >= ?`).get(inicio).n;
    const editaisNovos = d.prepare('SELECT COUNT(*) n FROM editais WHERE criado_em >= ?').get(inicio).n;
    const resultado = { novidades, editais_novos: editaisNovos, erros: r.erros, fontes: d.prepare('SELECT COUNT(*) n FROM fontes WHERE ativo = 1').get().n, em: inicio };
    ultimaBuscaManual = { em: Date.now(), resultado };
    res.json(resultado);
  });

  // ---------- editais ----------
  api.get('/editais', (req, res) => {
    res.json(db.get().prepare(`SELECT id, titulo, url, concurso_id, status, erro, paginas, resumo_ia IS NOT NULL tem_ia, criado_em, atualizado_em
      FROM editais ORDER BY id DESC`).all());
  });

  api.get('/editais/:id', (req, res) => {
    const e = db.get().prepare('SELECT * FROM editais WHERE id = ?').get(Number(req.params.id));
    if (!e) return res.status(404).json({ erro: 'Edital não encontrado' });
    const out = { ...e, resumo_regras: e.resumo_regras ? JSON.parse(e.resumo_regras) : null, resumo_ia: e.resumo_ia ? JSON.parse(e.resumo_ia) : null };
    if (!req.query.texto) delete out.texto;
    res.json(out);
  });

  // ---------- matérias e aulas ----------
  api.get('/materias', (req, res) => {
    const p = perfil(req);
    const cont = estudo.contagemPorMateria();
    const lidas = new Set(estudo.secoesLidas(p).map((l) => `${l.materia}/${l.secao}`));
    const dem = Object.fromEntries(estudo.desempenho(p).por_materia.map((m) => [m.materia, m]));
    res.json(content.get().materias.map((m) => ({
      id: m.id, nome: m.nome, sigla: m.sigla, grupo: m.grupo, descricao: m.descricao, concursos: m.concursos, sem_questoes: Boolean(m.sem_questoes),
      secoes: { total: m.secoes.length, lidas: m.secoes.filter((s) => lidas.has(`${m.id}/${s.id}`)).length, minutos: m.secoes.reduce((a, s) => a + s.minutos, 0) },
      questoes: cont[m.id] || { total: 0, niveis: { 1: 0, 2: 0, 3: 0 } },
      desempenho: dem[m.id] || null,
    })));
  });

  const resumoSecao = (s, lidas) => ({ id: s.id, titulo: s.titulo, nivel: s.nivel, resumo: s.resumo, minutos: s.minutos, lida: lidas.has(s.id) });

  api.get('/materias/:id', (req, res) => {
    const m = content.get().materias.find((x) => x.id === req.params.id);
    if (!m) return res.status(404).json({ erro: 'Matéria não encontrada' });
    const lidas = new Set(estudo.secoesLidas(perfil(req), m.id).map((r) => r.secao));
    const { secoes, ...resto } = m;
    res.json({ ...resto, secoes: secoes.map((s) => resumoSecao(s, lidas)), topicos: estudo.topicos(m.id),
      questoes: estudo.contagemPorMateria()[m.id] || { total: 0, niveis: {} } });
  });

  api.get('/materias/:id/secoes/:secao', (req, res) => {
    const m = content.get().materias.find((x) => x.id === req.params.id);
    const i = m ? m.secoes.findIndex((s) => s.id === req.params.secao) : -1;
    if (i < 0) return res.status(404).json({ erro: 'Seção não encontrada' });
    const lidas = new Set(estudo.secoesLidas(perfil(req), m.id).map((r) => r.secao));
    const s = m.secoes[i];
    res.json({
      materia: { id: m.id, nome: m.nome, sigla: m.sigla, sem_questoes: Boolean(m.sem_questoes), concursos: m.concursos },
      secao: { ...resumoSecao(s, lidas), markdown: s.markdown },
      posicao: i + 1, total: m.secoes.length, lidas: lidas.size,
      anterior: i > 0 ? resumoSecao(m.secoes[i - 1], lidas) : null,
      proxima: i < m.secoes.length - 1 ? resumoSecao(m.secoes[i + 1], lidas) : null,
    });
  });

  api.post('/materias/:id/secoes/:secao/lida', (req, res) => {
    estudo.marcarSecao(perfil(req), req.params.id, req.params.secao, req.body?.lida !== false);
    res.json({ ok: true });
  });

  // ---------- treino, simulado, sessões ----------
  api.post('/treino', (req, res) => res.json(estudo.iniciarTreino(perfil(req), req.body || {})));
  api.post('/simulado', (req, res) => res.json(estudo.iniciarSimulado(perfil(req), String(req.body?.concurso || ''))));
  api.get('/sessoes/:id', (req, res) => res.json(estudo.detalheSessao(perfil(req), req.params.id)));
  api.post('/sessoes/:id/responder', (req, res) =>
    res.json(estudo.responder(perfil(req), req.params.id, String(req.body?.questao_id || ''), req.body?.escolhida)));
  api.post('/sessoes/:id/finalizar', (req, res) => res.json(estudo.finalizar(perfil(req), req.params.id, req.body || {})));
  api.get('/desempenho', (req, res) => res.json(estudo.desempenho(perfil(req))));

  // ---------- administração ----------
  api.get('/admin/estado', admin, async (req, res) => {
    const d = db.get();
    res.json({
      fontes: d.prepare('SELECT * FROM fontes ORDER BY tipo, nome').all(),
      execucoes: d.prepare('SELECT id, inicio, fim, novos, erros, log FROM execucoes ORDER BY id DESC LIMIT 10').all(),
      crawler: crawler.situacao(),
      llm: await llm.status(Boolean(req.query.forcar)),
      questoes: d.prepare('SELECT origem, ativo, COUNT(*) n FROM questoes GROUP BY origem, ativo').all(),
      editais: d.prepare('SELECT status, COUNT(*) n FROM editais GROUP BY status').all(),
      telegram: Boolean(config.telegram.token && config.telegram.chatId),
      protegido: Boolean(config.adminToken),
    });
  });

  api.post('/admin/crawler/executar', admin, (req, res) => {
    const jaRodando = crawler.situacao().rodando;
    crawler.executar({ somenteFonte: req.body?.fonte || null }).catch((e) => console.error('[crawler]', e));
    res.json({ ok: true, jaRodando });
  });

  api.patch('/admin/fontes/:id', admin, (req, res) => {
    db.get().prepare('UPDATE fontes SET ativo = ? WHERE id = ?').run(req.body?.ativo ? 1 : 0, req.params.id);
    res.json({ ok: true });
  });

  api.post('/admin/editais', admin, async (req, res) => {
    const { url, titulo, concurso_id } = req.body || {};
    if (!/^https?:\/\//.test(url || '')) return res.status(400).json({ erro: 'Informe o link (http/https) do edital' });
    const ids = content.get().concursos.map((c) => c.id).concat('outros');
    const ed = editais.registrar({ url, titulo: titulo || 'Edital adicionado manualmente', concurso_id: ids.includes(concurso_id) ? concurso_id : 'outros' });
    res.json(await editais.processar(ed.id));
  });

  api.post('/admin/editais/:id/reprocessar', admin, async (req, res) => {
    const id = Number(req.params.id);
    if (req.body?.baixarDeNovo) db.get().prepare('UPDATE editais SET texto = NULL WHERE id = ?').run(id);
    const r = await editais.processar(id, { comIA: req.body?.ia !== false });
    res.json({ id: r.id, status: r.status, erro: r.erro, tem_ia: Boolean(r.resumo_ia) });
  });

  api.post('/admin/llm', admin, async (req, res) => {
    const b = req.body || {};
    if (b.provider && ['auto', 'anthropic', 'ollama', 'none'].includes(b.provider)) db.setConfig('llm_provider', b.provider);
    if (b.anthropic_model) db.setConfig('anthropic_model', String(b.anthropic_model).trim());
    if (b.ollama_model) db.setConfig('ollama_model', String(b.ollama_model).trim());
    if (b.ollama_url) db.setConfig('ollama_url', String(b.ollama_url).trim().replace(/\/$/, ''));
    res.json(await llm.status(true));
  });

  api.post('/admin/questoes/gerar', admin, async (req, res) => res.json({ questoes: await gerador.gerar(req.body || {}) }));

  api.post('/admin/questoes/importar', admin, async (req, res) => {
    const b = req.body || {};
    if (!content.get().materias.some((m) => m.id === b.materia)) return res.status(400).json({ erro: 'Escolha a matéria' });
    let texto = b.texto || '';
    if (!texto && /^https?:\/\//.test(b.url || '')) texto = (await editais.extrairTexto(b.url)).texto;
    res.json(importador.parseProva(texto, { materia: b.materia, gabarito: b.gabarito, fonte: b.fonte, nivel: Number(b.nivel) || 2, topico: b.topico || 'Prova anterior' }));
  });

  api.post('/admin/questoes/salvar', admin, (req, res) => {
    const qs = Array.isArray(req.body?.questoes) ? req.body.questoes : [];
    res.json({ salvas: gerador.salvar(qs, req.body?.origem === 'ia' ? 'ia' : 'importada') });
  });

  api.get('/admin/questoes', admin, (req, res) => {
    const cond = ['1 = 1'];
    const args = [];
    if (req.query.materia) { cond.push('materia = ?'); args.push(String(req.query.materia)); }
    if (req.query.origem) { cond.push('origem = ?'); args.push(String(req.query.origem)); }
    const rows = db.get().prepare(`SELECT * FROM questoes WHERE ${cond.join(' AND ')} ORDER BY criado_em DESC LIMIT 200`).all(...args);
    res.json(rows.map((q) => ({ ...estudo.completa(q), ativo: Boolean(q.ativo) })));
  });

  api.patch('/admin/questoes/:id', admin, (req, res) => {
    db.get().prepare('UPDATE questoes SET ativo = ? WHERE id = ?').run(req.body?.ativo ? 1 : 0, req.params.id);
    res.json({ ok: true });
  });

  api.post('/admin/conteudo/recarregar', admin, (req, res) => {
    content.load();
    res.json(content.syncQuestoes());
  });

  api.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));
  // eslint-disable-next-line no-unused-vars
  api.use((err, req, res, next) => {
    const status = err.status || (err instanceof SyntaxError ? 400 : 500);
    if (status >= 500) console.error(err);
    res.status(status).json({ erro: err.message || 'Erro interno' });
  });

  app.use('/api', api);
  app.get('/vendor/marked.js', (req, res) => res.sendFile(path.join(__dirname, 'node_modules', 'marked', 'lib', 'marked.umd.js')));
  app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
  app.get('/{*rota}', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
  return app;
}

function iniciar() {
  db.open();
  content.load();
  const sync = content.syncQuestoes();
  if (sync.erros.length) console.warn('[conteúdo] questões com problema:', sync.erros);
  crawler.semearFontes();
  const app = criarApp();
  const server = app.listen(config.port, () => {
    console.log(`Aprova VR rodando em http://localhost:${config.port}`);
    console.log(`Banco de questões: +${sync.inseridas} novas, ${sync.atualizadas} atualizadas, ${sync.desativadas} desativadas`);
  });
  crawler.agendar();
  return server;
}

if (require.main === module) iniciar();

module.exports = { criarApp, iniciar };
