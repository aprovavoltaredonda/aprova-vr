'use strict';
// Modo site estático (GitHub Pages): responde às mesmas rotas da API do servidor, usando os arquivos
// dados/estudo.json e dados/novidades.json (gerados por scripts/gerar-site.js) e guardando o progresso
// no próprio aparelho (localStorage). O app.js usa isto quando window.APROVA_LOCAL existe.
(() => {
  const CHAVE = 'aprova:estado';
  const agoraSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
  const sqlMenosDias = (dias) => new Date(Date.now() - dias * 864e5).toISOString().slice(0, 19).replace('T', ' ');
  const erro = (msg, status = 400) => Object.assign(new Error(msg), { status });
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  let estudo = null;
  let novidades = null;
  let porId = null;

  async function baixar(arquivo, fresco = false) {
    const r = await fetch(`dados/${arquivo}${fresco ? `?t=${Date.now()}` : ''}`, { cache: fresco ? 'no-store' : 'default' });
    if (!r.ok) throw erro(`Não foi possível carregar ${arquivo} (${r.status})`, r.status);
    return r.json();
  }
  async function carregarEstudo() {
    if (!estudo) {
      estudo = await baixar('estudo.json');
      porId = new Map(estudo.questoes.map((q) => [q.id, q]));
    }
    return estudo;
  }
  async function carregarNovidades(fresco = false) {
    if (!novidades || fresco) novidades = await baixar('novidades.json', fresco);
    return novidades;
  }

  // ---------- progresso no aparelho ----------
  function ler() {
    try {
      const e = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      return { respostas: e.respostas || [], sessoes: e.sessoes || {}, lidas: e.lidas || {}, seq: e.seq || 0 };
    } catch { return { respostas: [], sessoes: {}, lidas: {}, seq: 0 }; }
  }
  function gravar(e) { localStorage.setItem(CHAVE, JSON.stringify(e)); }

  const publica = (q) => ({ id: q.id, materia: q.materia, nivel: q.nivel, topico: q.topico, enunciado: q.enunciado, alternativas: q.alternativas, origem: q.origem, fonte: q.fonte });
  const completa = (q) => ({ ...publica(q), correta: q.correta, comentario: q.comentario });

  function embaralhar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function ultimaResposta(e) {
    const m = new Map();
    for (const r of e.respostas) m.set(r.questao_id, r); // em ordem: a última vence
    return m;
  }

  function selecionar(e, { materias, qtd, nivel = 0, modo = 'aleatorio', topico = null, excluir = [] }) {
    const fora = new Set(excluir);
    const ult = modo === 'aleatorio' ? null : ultimaResposta(e);
    const lista = estudo.questoes.filter((q) => materias.includes(q.materia) && (!nivel || q.nivel === nivel) && (!topico || q.topico === topico) && !fora.has(q.id)
      && (modo === 'nao-respondidas' ? !ult.has(q.id) : modo === 'erradas' ? ult.get(q.id)?.acertou === 0 : true));
    return embaralhar(lista).slice(0, qtd);
  }

  function criarSessao(e, tipo, alvo, qs) {
    const id = uuid();
    e.sessoes[id] = { id, tipo, alvo, questoes: qs.map((q) => q.id), criado_em: agoraSql(), finalizado_em: null, acertos: null, duracao_seg: null };
    gravar(e);
    return id;
  }

  function iniciarTreino({ materia, materias, qtd = 20, nivel = 0, modo = 'aleatorio', topico = null }) {
    const e = ler();
    const lista = materias?.length ? materias : [materia];
    const validas = new Set(estudo.materias.map((m) => m.id));
    if (!lista.length || lista.some((m) => !validas.has(m))) throw erro('Matéria inválida');
    const n = Math.max(1, Math.min(100, Number(qtd) || 20));
    nivel = Number(nivel) || 0;
    let qs = selecionar(e, { materias: lista, qtd: n, nivel, modo, topico });
    let aviso = null;
    if (qs.length < n && modo !== 'aleatorio') {
      const extra = selecionar(e, { materias: lista, qtd: n - qs.length, nivel, topico, excluir: qs.map((q) => q.id) });
      if (extra.length) aviso = `Só havia ${qs.length} questão(ões) no modo escolhido; completei com ${extra.length} sorteada(s).`;
      qs = qs.concat(extra);
    }
    if (!qs.length) throw erro('Nenhuma questão encontrada com esses filtros.', 404);
    if (qs.length < n && !aviso) aviso = `O banco tem ${qs.length} questão(ões) com esses filtros.`;
    return { sessao_id: criarSessao(e, 'treino', lista.join(','), qs), tipo: 'treino', aviso, questoes: qs.map(publica) };
  }

  function iniciarSimulado(concursoId) {
    const e = ler();
    const c = estudo.concursos.find((x) => x.id === concursoId);
    if (!c?.simulado) throw erro('Concurso sem simulado', 404);
    const qs = [];
    const faltas = [];
    for (const parte of c.simulado.composicao) {
      const sel = selecionar(e, { materias: [parte.materia], qtd: parte.qtd, excluir: qs.map((q) => q.id) });
      if (sel.length < parte.qtd) faltas.push(`${parte.materia}: ${sel.length}/${parte.qtd}`);
      qs.push(...sel);
    }
    return {
      sessao_id: criarSessao(e, 'simulado', concursoId, qs), tipo: 'simulado', concurso: { id: c.id, nome: c.nome, sigla: c.sigla },
      duracao_min: c.simulado.duracao_min, nota_minima: c.simulado.nota_minima,
      aviso: faltas.length ? `Banco ainda incompleto para o formato real (${faltas.join('; ')}).` : null,
      questoes: qs.map(publica),
    };
  }

  function sessaoDo(e, id) {
    const s = e.sessoes[id];
    if (!s) throw erro('Sessão não encontrada', 404);
    return s;
  }

  function gravarResposta(e, s, questaoId, escolhida) {
    if (!s.questoes.includes(questaoId)) throw erro('Questão fora da sessão');
    const q = porId.get(questaoId);
    if (!q) throw erro('Questão não encontrada', 404);
    const k = Number(escolhida);
    if (!Number.isInteger(k) || k < 0 || k >= q.alternativas.length) throw erro('Alternativa inválida');
    const acertou = k === q.correta ? 1 : 0;
    const ja = e.respostas.find((r) => r.sessao_id === s.id && r.questao_id === questaoId);
    if (ja) { ja.escolhida = k; ja.acertou = acertou; } else e.respostas.push({ id: ++e.seq, sessao_id: s.id, questao_id: questaoId, escolhida: k, acertou, criado_em: agoraSql() });
    return { acertou: Boolean(acertou), correta: q.correta, comentario: q.comentario };
  }

  function responder(sessaoId, questaoId, escolhida) {
    const e = ler();
    const s = sessaoDo(e, sessaoId);
    if (s.finalizado_em) throw erro('Sessão já finalizada', 409);
    if (s.tipo === 'simulado') throw erro('No simulado o gabarito sai só no fim');
    const r = gravarResposta(e, s, questaoId, escolhida);
    gravar(e);
    return r;
  }

  function finalizar(sessaoId, { respostas = {}, duracao_seg = null } = {}) {
    const e = ler();
    const s = sessaoDo(e, sessaoId);
    if (!s.finalizado_em) {
      for (const [qid, esc] of Object.entries(respostas)) {
        if (esc === null || esc === undefined || esc === '') continue;
        gravarResposta(e, s, qid, esc);
      }
      s.acertos = e.respostas.filter((r) => r.sessao_id === s.id && r.acertou).length;
      s.finalizado_em = agoraSql();
      s.duracao_seg = duracao_seg ? Math.round(Number(duracao_seg)) : null;
      gravar(e);
    }
    return detalheSessao(sessaoId);
  }

  function detalheSessao(sessaoId) {
    const e = ler();
    const s = sessaoDo(e, sessaoId);
    const resp = new Map(e.respostas.filter((r) => r.sessao_id === s.id).map((r) => [r.questao_id, r]));
    const qs = s.questoes.map((id) => porId.get(id)).filter(Boolean);
    const porMateria = {};
    for (const q of qs) {
      porMateria[q.materia] ??= { total: 0, acertos: 0 };
      porMateria[q.materia].total++;
      if (resp.get(q.id)?.acertou) porMateria[q.materia].acertos++;
    }
    const finalizada = Boolean(s.finalizado_em);
    return {
      id: s.id, tipo: s.tipo, alvo: s.alvo, criado_em: s.criado_em, finalizado_em: s.finalizado_em, duracao_seg: s.duracao_seg,
      total: qs.length, acertos: s.acertos ?? [...resp.values()].filter((r) => r.acertou).length, respondidas: resp.size, por_materia: porMateria,
      questoes: qs.map((q) => {
        const r = resp.get(q.id);
        const base = s.tipo === 'simulado' && !finalizada ? publica(q) : completa(q);
        return { ...base, escolhida: r ? r.escolhida : null, acertou: r ? Boolean(r.acertou) : null };
      }),
    };
  }

  function secoesLidas(e, materia = null) {
    const existe = new Set(estudo.materias.flatMap((m) => m.secoes.map((s) => `${m.id}/${s.id}`)));
    return Object.entries(e.lidas).filter(([k]) => existe.has(k) && (!materia || k.startsWith(`${materia}/`)))
      .map(([k, lida_em]) => { const [m, s] = k.split('/'); return { materia: m, secao: s, lida_em }; });
  }

  function desempenho() {
    const e = ler();
    const mat = {};
    const top = {};
    const dia = {};
    const corte = sqlMenosDias(30).slice(0, 10);
    for (const r of e.respostas) {
      const q = porId.get(r.questao_id);
      if (q) {
        const m = (mat[q.materia] ??= { materia: q.materia, respondidas: 0, acertos: 0, ids: new Set() });
        m.respondidas++; m.acertos += r.acertou; m.ids.add(q.id);
        const t = (top[`${q.materia}|${q.topico}`] ??= { materia: q.materia, topico: q.topico, respondidas: 0, acertos: 0 });
        t.respondidas++; t.acertos += r.acertou;
      }
      const d = r.criado_em.slice(0, 10);
      if (d >= corte) { const x = (dia[d] ??= { dia: d, respondidas: 0, acertos: 0 }); x.respondidas++; x.acertos += r.acertou; }
    }
    const ult = ultimaResposta(e);
    return {
      total: {
        respondidas: e.respostas.length, acertos: e.respostas.reduce((a, r) => a + r.acertou, 0),
        distintas: new Set(e.respostas.map((r) => r.questao_id)).size, erradas_pendentes: [...ult.values()].filter((r) => r.acertou === 0).length,
      },
      por_materia: Object.values(mat).map(({ ids, ...m }) => ({ ...m, distintas: ids.size })),
      por_topico: Object.values(top).filter((t) => t.respondidas >= 2)
        .sort((a, b) => a.acertos / a.respondidas - b.acertos / b.respondidas || b.respondidas - a.respondidas).slice(0, 12),
      por_dia: Object.values(dia).sort((a, b) => a.dia.localeCompare(b.dia)),
      sessoes: Object.values(e.sessoes).sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 25)
        .map((s) => ({ id: s.id, tipo: s.tipo, alvo: s.alvo, criado_em: s.criado_em, finalizado_em: s.finalizado_em, acertos: s.acertos, duracao_seg: s.duracao_seg, total: s.questoes.length })),
      secoes: secoesLidas(e),
    };
  }

  function contagemPorMateria() {
    const out = {};
    for (const q of estudo.questoes) {
      const c = (out[q.materia] ??= { total: 0, niveis: { 1: 0, 2: 0, 3: 0 } });
      c.total++; c.niveis[q.nivel] = (c.niveis[q.nivel] || 0) + 1;
    }
    return out;
  }

  // ---------- novidades ----------
  const recente = (i) => (i.data_pub || i.criado_em) >= sqlMenosDias(365);
  const ordemData = (a, b) => (b.data_pub || b.criado_em).localeCompare(a.data_pub || a.criado_em) || b.id - a.id;
  const visiveis = () => novidades.itens.filter((i) => i.assunto === 'edital' || i.assunto === 'previsao');
  const nomesConcurso = () => Object.fromEntries(estudo.concursos.map((c) => [c.id, c.sigla]));

  function crawlerInfo() {
    return { rodando: false, intervaloHoras: novidades.intervalo_horas, ultima: novidades.ultima_execucao, estatico: true, gerado_em: novidades.gerado_em, acao_url: novidades.acao_url };
  }

  // ---------- roteador ----------
  async function handle(method, caminho, body = {}) {
    await carregarEstudo();
    const [rota, query = ''] = caminho.split('?');
    const q = Object.fromEntries(new URLSearchParams(query));
    const p = rota.split('/').filter(Boolean).map(decodeURIComponent);
    const e = ler();

    if (method === 'GET' && rota === '/concursos') return estudo.concursos;

    if (method === 'GET' && rota === '/resumo') {
      await carregarNovidades();
      const vis = visiveis();
      const porConcurso = {};
      for (const i of vis) porConcurso[i.concurso_id] = { total: (porConcurso[i.concurso_id]?.total || 0) + 1 };
      const dem = desempenho();
      return {
        concursos: estudo.concursos.map((x) => ({ id: x.id, nome: x.nome, sigla: x.sigla, cor: x.cor, situacao: x.situacao, itens: porConcurso[x.id] || { total: 0 } })),
        ultimos: vis.filter((i) => i.relevancia >= 2 && recente(i)).sort(ordemData).slice(0, 10),
        crawler: crawlerInfo(),
        estudo: { total: dem.total, questoes_banco: estudo.questoes.length, secoes_lidas: dem.secoes.length, secoes_total: estudo.materias.reduce((a, m) => a + m.secoes.length, 0) },
      };
    }

    if (method === 'GET' && p[0] === 'concursos' && p[1]) {
      await carregarNovidades();
      const c = estudo.concursos.find((x) => x.id === p[1]);
      if (!c) throw erro('Concurso não encontrado', 404);
      return {
        ...c,
        editais: novidades.editais.filter((x) => x.concurso_id === c.id).map(({ id, titulo, url, status, paginas, resumo_ia, criado_em }) => ({ id, titulo, url, status, paginas, tem_ia: resumo_ia ? 1 : 0, criado_em })),
        itens: visiveis().filter((i) => i.concurso_id === c.id).sort(ordemData).slice(0, 40),
        provas: novidades.provas.filter((i) => i.concurso_id === c.id),
      };
    }

    if (method === 'GET' && rota === '/novidades') {
      await carregarNovidades();
      if (q.novos_desde) return { novos: visiveis().filter((i) => !i.lido && i.relevancia >= 2 && i.criado_em > q.novos_desde).length };
      let lista = visiveis().filter((i) => i.relevancia >= 1);
      if (!q.historico) lista = lista.filter(recente);
      if (q.concurso) lista = lista.filter((i) => i.concurso_id === q.concurso);
      if (['edital', 'previsao'].includes(q.assunto)) lista = lista.filter((i) => i.assunto === q.assunto);
      if (q.q) { const t = q.q.toLowerCase(); lista = lista.filter((i) => `${i.titulo} ${i.contexto || ''}`.toLowerCase().includes(t)); }
      lista.sort(ordemData);
      const pagina = Math.max(1, Number(q.pagina) || 1);
      const urls = new Set(visiveis().filter(recente).map((i) => i.url));
      const ids = new Set(visiveis().filter(recente).map((i) => i.id));
      const editais = novidades.editais.filter((x) => x.status === 'pronto' && (urls.has(x.url) || ids.has(x.item_id)) && (!q.concurso || x.concurso_id === q.concurso))
        .sort((a, b) => b.id - a.id).slice(0, 6).map(({ id, titulo, concurso_id, criado_em }) => ({ id, titulo, concurso_id, criado_em }));
      return { total: lista.length, pagina, paginas: Math.ceil(lista.length / 30), itens: lista.slice((pagina - 1) * 30, pagina * 30), editais, nomes: nomesConcurso() };
    }

    // Botão "Buscar novidades agora": no site, a busca roda no GitHub a cada 3 horas; aqui baixamos a versão mais nova.
    if (method === 'POST' && rota === '/atualizar') {
      const antes = new Set((novidades?.itens || []).map((i) => i.id));
      await carregarNovidades(true);
      const novas = antes.size ? visiveis().filter((i) => !antes.has(i.id)).length : 0;
      return { novidades: novas, editais_novos: 0, erros: 0, em: novidades.ultima_execucao?.fim || novidades.gerado_em, estatico: true, gerado_em: novidades.gerado_em, acao_url: novidades.acao_url };
    }

    if (method === 'GET' && rota === '/editais') {
      await carregarNovidades();
      return novidades.editais.map(({ id, titulo, url, concurso_id, status, erro: er, paginas, resumo_ia, criado_em, atualizado_em }) => ({ id, titulo, url, concurso_id, status, erro: er, paginas, tem_ia: resumo_ia ? 1 : 0, criado_em, atualizado_em }));
    }
    if (method === 'GET' && p[0] === 'editais' && p[1]) {
      await carregarNovidades();
      const ed = novidades.editais.find((x) => String(x.id) === p[1]);
      if (!ed) throw erro('Edital não encontrado', 404);
      return ed;
    }

    if (method === 'GET' && rota === '/materias') {
      const cont = contagemPorMateria();
      const lidas = new Set(secoesLidas(e).map((l) => `${l.materia}/${l.secao}`));
      const dem = Object.fromEntries(desempenho().por_materia.map((m) => [m.materia, m]));
      return estudo.materias.map((m) => ({
        id: m.id, nome: m.nome, sigla: m.sigla, grupo: m.grupo, descricao: m.descricao, concursos: m.concursos, sem_questoes: Boolean(m.sem_questoes),
        secoes: { total: m.secoes.length, lidas: m.secoes.filter((s) => lidas.has(`${m.id}/${s.id}`)).length, minutos: m.secoes.reduce((a, s) => a + s.minutos, 0) },
        questoes: cont[m.id] || { total: 0, niveis: { 1: 0, 2: 0, 3: 0 } }, desempenho: dem[m.id] || null,
      }));
    }

    const resumoSecao = (s, lidas) => ({ id: s.id, titulo: s.titulo, nivel: s.nivel, resumo: s.resumo, minutos: s.minutos, lida: lidas.has(s.id) });
    if (p[0] === 'materias' && p[1]) {
      const m = estudo.materias.find((x) => x.id === p[1]);
      if (!m) throw erro('Matéria não encontrada', 404);
      const lidas = new Set(secoesLidas(e, m.id).map((r) => r.secao));
      if (method === 'GET' && p.length === 2) {
        const { secoes, ...resto } = m;
        const tops = {};
        for (const x of estudo.questoes) if (x.materia === m.id) tops[x.topico] = (tops[x.topico] || 0) + 1;
        return { ...resto, secoes: secoes.map((s) => resumoSecao(s, lidas)),
          topicos: Object.entries(tops).sort(([a], [b]) => a.localeCompare(b)).map(([topico, n]) => ({ topico, n })),
          questoes: contagemPorMateria()[m.id] || { total: 0, niveis: {} } };
      }
      const i = m.secoes.findIndex((s) => s.id === p[3]);
      if (p[2] !== 'secoes' || i < 0) throw erro('Seção não encontrada', 404);
      if (method === 'POST' && p[4] === 'lida') {
        const k = `${m.id}/${p[3]}`;
        if (body?.lida !== false) e.lidas[k] ??= agoraSql(); else delete e.lidas[k];
        gravar(e);
        return { ok: true };
      }
      const s = m.secoes[i];
      return {
        materia: { id: m.id, nome: m.nome, sigla: m.sigla, sem_questoes: Boolean(m.sem_questoes), concursos: m.concursos },
        secao: { ...resumoSecao(s, lidas), markdown: s.markdown }, posicao: i + 1, total: m.secoes.length, lidas: lidas.size,
        anterior: i > 0 ? resumoSecao(m.secoes[i - 1], lidas) : null,
        proxima: i < m.secoes.length - 1 ? resumoSecao(m.secoes[i + 1], lidas) : null,
      };
    }

    if (method === 'POST' && rota === '/treino') return iniciarTreino(body || {});
    if (method === 'POST' && rota === '/simulado') return iniciarSimulado(String(body?.concurso || ''));
    if (p[0] === 'sessoes' && p[1]) {
      if (method === 'GET') return detalheSessao(p[1]);
      if (p[2] === 'responder') return responder(p[1], String(body?.questao_id || ''), body?.escolhida);
      if (p[2] === 'finalizar') return finalizar(p[1], body || {});
    }
    if (method === 'GET' && rota === '/desempenho') return desempenho();
    if (p[0] === 'admin') throw erro('A administração só existe na versão que roda no computador.', 404);
    throw erro('Rota não encontrada', 404);
  }

  window.APROVA_LOCAL = { handle, carregarNovidades };
})();
