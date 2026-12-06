'use strict';
const cheerio = require('cheerio');
const db = require('../db');
const config = require('../config');
const editais = require('../editais');
const { fetchText } = require('./fetch');
const { classificar, tipoDocumento, assunto, norm } = require('./classify');
const FONTES_PADRAO = require('./sources');

const MAX_EDITAIS_POR_RODADA = 6;
const DIAS_NOVIDADE = 45; // itens publicados há mais tempo entram no histórico sem aviso
let rodando = null;
let timer = null;
let proxima = null;

const txt = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const abs = (href, base) => { try { return new URL(href, base).toString(); } catch { return null; } };
const GENERICO = /^(clique aqui|aqui|acesse|saiba mais|leia mais|ver mais|download|baixar|link|edital|\+|mais)$/i;

function semearFontes() {
  const d = db.get();
  const ins = d.prepare(`INSERT INTO fontes (id, nome, tipo, url, opcoes) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET nome = excluded.nome, tipo = excluded.tipo, url = excluded.url, opcoes = excluded.opcoes`);
  for (const f of FONTES_PADRAO) ins.run(f.id, f.nome, f.tipo, f.url, JSON.stringify(f.opcoes || {}));
  // Itens gravados sem data: tenta tirar a data do título (ex.: "CONVOCAÇÃO 20/02/2020").
  const upd = d.prepare('UPDATE itens SET data_pub = ? WHERE id = ?');
  for (const it of d.prepare("SELECT id, titulo FROM itens WHERE data_pub IS NULL AND titulo GLOB '*[0-9][0-9]/[0-9][0-9]/[0-9][0-9][0-9][0-9]*'").all()) {
    const dt = dataDoTitulo(it.titulo);
    if (dt) upd.run(dt, it.id);
  }
  limparIrrelevantes();
}

// Reaplica o filtro de assunto ao que já está gravado: apaga convocações, resultados, dicas etc.
// e preenche a coluna "assunto" do que fica. Provas anteriores ficam (servem para estudo).
function limparIrrelevantes() {
  const d = db.get();
  const apagar = d.prepare('DELETE FROM itens WHERE id = ?');
  const marcar = d.prepare('UPDATE itens SET assunto = ? WHERE id = ?');
  let apagados = 0;
  db.tx(() => {
    for (const it of d.prepare('SELECT id, titulo, tipo, assunto FROM itens').all()) {
      const a = it.tipo === 'prova' ? 'prova' : assunto(it.titulo);
      if (!a) { apagar.run(it.id); apagados++; } else if (a !== it.assunto) marcar.run(a, it.id);
    }
  });
  if (apagados && process.env.NODE_ENV !== 'test') console.log(`[crawler] ${apagados} itens fora do assunto (convocações, resultados, dicas...) removidos`);
  return apagados;
}

// ---------- parsers ----------

function parseRss(xml) {
  const $ = cheerio.load(xml, { xmlMode: true });
  return $('item').map((_, el) => {
    const it = $(el);
    const titulo = txt(it.find('title').first().text());
    const fonte = txt(it.find('source').first().text());
    const pub = it.find('pubDate').first().text();
    const d = pub ? new Date(pub) : null;
    return {
      titulo,
      url: txt(it.find('link').first().text()),
      data_pub: d && !Number.isNaN(d.getTime()) ? d.toISOString() : null,
      resumo: fonte ? `Fonte: ${fonte}` : null,
    };
  }).get().filter((i) => i.titulo && i.url);
}

function parseFevreLista(html, base) {
  const $ = cheerio.load(html);
  const out = [];
  $('a').each((_, a) => {
    const href = $(a).attr('href') || '';
    if (!/mod\/concurso\/\?id=\d+/.test(href)) return;
    const pai = $(a).closest('p, li, div');
    const titulo = txt(pai.text().replace($(a).text(), ''));
    const url = abs(href, base);
    const id = (href.match(/id=(\d+)/) || [])[1];
    if (titulo && url) out.push({ id, titulo, url });
  });
  return out;
}

function parseFevreDetalhe(html, base) {
  const $ = cheerio.load(html);
  const docs = [];
  $('a').each((_, a) => {
    const href = $(a).attr('href') || '';
    if (!/\/restrito\//.test(href)) return;
    const titulo = txt($(a).text()).replace(/^-\s*/, '');
    const url = abs(href, base);
    if (titulo && url) docs.push({ titulo, url });
  });
  const corpo = txt($('#view-noticia').text() || $('body').text());
  const insc = corpo.match(/Inscri[çc][õo]es:\s*(.{10,90}?)(?:EDITAL|Leis|$)/i);
  return { docs, inscricoes: insc ? txt(insc[1]) : null };
}

function parsePci(html, base, { uf = ['RJ'] } = {}) {
  const $ = cheerio.load(html);
  const out = [];
  $('div.da').each((_, el) => {
    const b = $(el);
    const a = b.find('.ca a').first();
    const url = abs(a.attr('href') || b.attr('data-url') || '', base);
    const nome = txt(a.text());
    const titulo = txt(a.attr('title')) || nome;
    const estado = txt(b.find('.cc').text()).toUpperCase();
    const detalhes = txt(b.find('.cd').text());
    const data = txt(b.find('.ce').text());
    if (!url || !titulo) return;
    if (uf.length && !uf.some((u) => estado.includes(u))) return;
    out.push({ titulo, url, resumo: [nome !== titulo ? nome : null, detalhes, data ? `Inscrições até ${data}` : null].filter(Boolean).join(' · '), estado });
  });
  return out;
}

function parsePagina(html, base, opcoes = {}) {
  const $ = cheerio.load(html);
  const out = [];
  $('a[href]').each((_, a) => {
    const href = $(a).attr('href');
    const url = abs(href, base);
    if (!url || url.startsWith('javascript:') || url.split('#')[0] === base.split('#')[0]) return;
    if (opcoes.linkInclui && !url.includes(opcoes.linkInclui)) return;
    let titulo = txt($(a).text()) || txt($(a).attr('title'));
    if (!titulo || GENERICO.test(titulo)) titulo = txt($(a).closest('p, li, tr, div').text()).slice(0, 200);
    if (!titulo || titulo.length < 6) return;
    if (opcoes.tipoItem === 'prova') {
      const slug = decodeURIComponent(url.split('/').filter(Boolean).pop() || '').replace(/-/g, ' ');
      if (slug && !norm(titulo).includes(norm(slug))) titulo = `${titulo}: ${slug}`;
    }
    if (opcoes.filtroTexto && !new RegExp(opcoes.filtroTexto, 'i').test(norm(`${titulo} ${url}`))) return;
    out.push({ titulo, url });
  });
  const vistos = new Set();
  return out.filter((i) => (vistos.has(i.url) ? false : vistos.add(i.url)));
}

// Procura links de edital (PDF) numa página de notícia/concurso.
async function editaisNaPagina(url) {
  const { text, finalUrl } = await fetchText(url);
  const $ = cheerio.load(text);
  const achados = [];
  $('a[href]').each((_, a) => {
    const href = abs($(a).attr('href'), finalUrl);
    const t = txt($(a).text());
    if (!href) return;
    const alvo = norm(`${t} ${href}`);
    if (/edital/.test(alvo) && (/\.pdf($|\?)/i.test(href) || /edital/.test(norm(t))) && !/retifica|resultado|gabarito/.test(alvo)) {
      achados.push({ titulo: t && !GENERICO.test(t) ? t : 'Edital', url: href });
    }
  });
  const v = new Set();
  return achados.filter((i) => (v.has(i.url) ? false : v.add(i.url))).slice(0, 5);
}

// ---------- gravação ----------

function dataDoTitulo(t) {
  const m = String(t || '').match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  if (!m) return null;
  const dt = new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00Z`);
  return Number.isNaN(dt.getTime()) || dt > new Date() ? null : dt.toISOString();
}

// Grava um item se ele for sobre concurso aberto ou previsto (ver classify.assunto). Devolve o id, ou null se
// o item foi descartado ou já existia.
function inserirItem(ctx, item) {
  const d = db.get();
  if (item.tipo === 'prova') item.assunto = 'prova';
  else if (!item.assunto) item.assunto = assunto(item.titulo);
  if (!item.assunto) return null;
  if (!item.data_pub) item.data_pub = dataDoTitulo(item.titulo);
  const antigo = item.data_pub && Date.now() - new Date(item.data_pub).getTime() > DIAS_NOVIDADE * 864e5;
  const silencioso = ctx.primeiraVez || antigo;
  const r = d.prepare(`INSERT INTO itens (fonte_id, url, titulo, resumo, contexto, data_pub, concurso_id, tipo, assunto, relevancia, lido, notificado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(url) DO NOTHING`)
    .run(ctx.fonte.id, item.url, item.titulo.slice(0, 400), item.resumo || null, item.contexto || null, item.data_pub || null,
      item.concurso_id, item.tipo || 'noticia', item.assunto, item.relevancia, silencioso ? 1 : 0, silencioso ? 1 : 0);
  if (r.changes > 0) {
    ctx.novos++;
    const row = d.prepare('SELECT id FROM itens WHERE url = ?').get(item.url);
    return row.id;
  }
  return null;
}

function registrarEdital(ctx, { url, titulo, concurso_id, item_id }) {
  const ed = editais.registrar({ url, titulo, concurso_id, item_id });
  if (ed.status === 'pendente') ctx.editaisPendentes.add(ed.id);
}

// ---------- coletores por tipo de fonte ----------

async function coletarRss(ctx) {
  const { text } = await fetchText(ctx.fonte.url, { accept: 'application/rss+xml,application/xml,text/xml' });
  let n = 0;
  for (const it of parseRss(text)) {
    const c = classificar(it.titulo);
    if (!c.relevante) continue;
    n++;
    inserirItem(ctx, { ...it, ...c, tipo: 'noticia' });
  }
  return n;
}

async function coletarFevre(ctx) {
  const { text, finalUrl } = await fetchText(ctx.fonte.url);
  const lista = parseFevreLista(text, finalUrl);
  const alvos = new Map();
  for (const c of lista) {
    const cl = classificar(c.titulo, { exigirTermoConcurso: false });
    if (cl.relevante) alvos.set(c.id, { ...c, concurso_id: cl.concurso_id, relevancia: cl.relevancia });
  }
  // Concursos antigos acompanhados (ex.: GMVR 2018): só interessa se sair edital, retificação ou termo aditivo novo.
  for (const a of ctx.opcoes.acompanhar || []) {
    if (!alvos.has(a.id)) {
      alvos.set(a.id, { id: a.id, titulo: a.titulo, concurso_id: a.concurso_id, relevancia: 3, acompanhado: true,
        url: abs(`/fevre/mod/concursopublico/mod/concurso/?id=${a.id}`, finalUrl) });
    }
  }
  let n = 0;
  for (const alvo of alvos.values()) {
    // Concurso novo na capa da FEVRE com termo de segurança: é aviso de abertura.
    if (!alvo.acompanhado) {
      inserirItem(ctx, { titulo: alvo.titulo, url: alvo.url, concurso_id: alvo.concurso_id, relevancia: alvo.relevancia, tipo: 'concurso', assunto: assunto(alvo.titulo, 'edital') });
    }
    const det = await fetchText(alvo.url);
    const { docs, inscricoes } = parseFevreDetalhe(det.text, det.finalUrl);
    for (const doc of docs) {
      const tipo = tipoDocumento(doc.titulo);
      if (tipo !== 'edital' && !assunto(doc.titulo)) continue; // convocação, resultado, recurso...
      n++;
      const itemId = inserirItem(ctx, {
        titulo: doc.titulo, url: doc.url, contexto: alvo.titulo, concurso_id: alvo.concurso_id,
        relevancia: alvo.relevancia, tipo, resumo: inscricoes ? `Inscrições: ${inscricoes}` : null,
      });
      if (tipo === 'edital') {
        registrarEdital(ctx, { url: doc.url, titulo: `${doc.titulo}: ${alvo.titulo}`, concurso_id: alvo.concurso_id, item_id: itemId });
      }
    }
  }
  ctx.log(`FEVRE: ${lista.length} concursos na capa, ${alvos.size} acompanhados`);
  return n;
}

async function coletarPci(ctx) {
  const { text, finalUrl } = await fetchText(ctx.fonte.url);
  let n = 0;
  for (const it of parsePci(text, finalUrl, ctx.opcoes)) {
    const c = classificar(`${it.titulo} ${it.resumo}`, { exigirTermoConcurso: false });
    if (!c.relevante) continue;
    n++;
    // A página lista concursos com inscrições abertas: sem ruído, é edital aberto.
    const id = inserirItem(ctx, { ...it, ...c, tipo: 'noticia', assunto: assunto(it.titulo, 'edital') });
    if (id && c.relevancia >= 3) await seguirParaEditais(ctx, it.url, c.concurso_id, id);
  }
  return n;
}

async function coletarPagina(ctx) {
  const o = ctx.opcoes;
  const { text, finalUrl } = await fetchText(ctx.fonte.url);
  let n = 0;
  for (const it of parsePagina(text, finalUrl, o)) {
    let c = classificar(`${it.titulo} ${o.contexto || ''}`, { exigirTermoConcurso: o.exigirTermoConcurso !== false });
    if (o.concursoFixo) c = { relevante: true, concurso_id: o.concursoFixo, relevancia: 2 };
    else if (o.tipoItem === 'prova' && !c.relevante) c = { relevante: true, concurso_id: 'outros', relevancia: 1 };
    if (!c.relevante) continue;
    n++;
    const id = inserirItem(ctx, { ...it, ...c, tipo: o.tipoItem || 'noticia', contexto: o.contexto || null,
      assunto: o.tipoItem === 'prova' ? 'prova' : assunto(it.titulo, o.assuntoFixo || null) });
    if (id && c.relevancia >= 3 && (o.tipoItem || 'noticia') === 'noticia') await seguirParaEditais(ctx, it.url, c.concurso_id, id);
  }
  return n;
}

async function seguirParaEditais(ctx, url, concurso_id, itemId) {
  try {
    for (const e of await editaisNaPagina(url)) {
      registrarEdital(ctx, { url: e.url, titulo: e.titulo, concurso_id, item_id: itemId });
      ctx.log(`Edital encontrado em ${url}: ${e.titulo}`);
    }
  } catch (e) {
    ctx.log(`Não deu para abrir ${url}: ${e.message}`);
  }
}

const COLETORES = { rss: coletarRss, fevre: coletarFevre, pci: coletarPci, pagina: coletarPagina };

// ---------- aviso pelo Telegram (opcional) ----------

async function avisarTelegram(log) {
  const { token, chatId } = config.telegram;
  if (!token || !chatId) return;
  const d = db.get();
  const itens = d.prepare("SELECT * FROM itens WHERE notificado = 0 AND relevancia >= 2 AND assunto IN ('edital', 'previsao') ORDER BY id LIMIT 20").all();
  if (!itens.length) return;
  const nomes = { 'gm-vr': 'Guarda Municipal VR', pmerj: 'PMERJ', pcerj: 'PCERJ', outros: 'Segurança RJ' };
  const linhas = itens.map((i) => `• [${nomes[i.concurso_id] || i.concurso_id}] ${i.titulo}${i.contexto ? ` (${i.contexto})` : ''}\n${i.url}`);
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: `Aprova VR: ${itens.length} novidade(s)\n\n${linhas.join('\n\n')}`.slice(0, 4000), disable_web_page_preview: true }),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const mark = d.prepare('UPDATE itens SET notificado = 1 WHERE id = ?');
    for (const i of itens) mark.run(i.id);
    log(`Telegram: ${itens.length} aviso(s) enviado(s)`);
  } catch (e) {
    log(`Telegram falhou: ${e.message}`);
  }
}

// ---------- execução ----------

async function executar({ somenteFonte = null, processarEditais = true } = {}) {
  if (rodando) return rodando;
  rodando = (async () => {
    const d = db.get();
    const exec = d.prepare('INSERT INTO execucoes (inicio) VALUES (datetime(\'now\'))').run();
    const execId = Number(exec.lastInsertRowid);
    const logs = [];
    const log = (m) => { const l = `${new Date().toLocaleTimeString('pt-BR')} ${m}`; logs.push(l); if (process.env.NODE_ENV !== 'test') console.log(`[crawler] ${m}`); };
    let novos = 0;
    let erros = 0;
    const editaisPendentes = new Set();
    const fontes = d.prepare('SELECT * FROM fontes WHERE ativo = 1').all().filter((f) => !somenteFonte || f.id === somenteFonte);
    for (const fonte of fontes) {
      const coletor = COLETORES[fonte.tipo];
      if (!coletor) continue;
      const ctx = { fonte, opcoes: JSON.parse(fonte.opcoes || '{}'), primeiraVez: !fonte.ultima_execucao, novos: 0, editaisPendentes, log };
      try {
        const vistos = await coletor(ctx);
        d.prepare("UPDATE fontes SET ultima_execucao = datetime('now'), ultimo_status = 'ok', ultimo_erro = NULL, itens_ultima = ? WHERE id = ?").run(vistos, fonte.id);
        log(`${fonte.nome}: ${vistos} itens relevantes, ${ctx.novos} novos`);
      } catch (e) {
        erros++;
        d.prepare("UPDATE fontes SET ultima_execucao = datetime('now'), ultimo_status = 'erro', ultimo_erro = ? WHERE id = ?").run(e.message, fonte.id);
        log(`${fonte.nome}: ERRO ${e.message}`);
      }
      novos += ctx.novos;
    }
    if (processarEditais) {
      const pend = d.prepare("SELECT id FROM editais WHERE status = 'pendente' ORDER BY id DESC LIMIT ?").all(MAX_EDITAIS_POR_RODADA).map((r) => r.id);
      for (const id of new Set([...editaisPendentes, ...pend])) {
        await editais.processar(id, { log });
      }
    }
    await avisarTelegram(log);
    d.prepare("UPDATE execucoes SET fim = datetime('now'), novos = ?, erros = ?, log = ? WHERE id = ?").run(novos, erros, logs.join('\n'), execId);
    return { id: execId, novos, erros, log: logs };
  })();
  try {
    return await rodando;
  } finally {
    rodando = null;
  }
}

function agendar() {
  if (!config.crawl.enabled) return;
  const intervalo = config.crawl.intervalHours * 3600e3;
  const rodar = () => {
    proxima = new Date(Date.now() + intervalo);
    executar().catch((e) => console.error('[crawler]', e));
  };
  proxima = new Date(Date.now() + config.crawl.firstRunDelaySec * 1000);
  setTimeout(() => { rodar(); timer = setInterval(rodar, intervalo); }, config.crawl.firstRunDelaySec * 1000).unref();
}

function situacao() {
  return { rodando: Boolean(rodando), proxima: proxima ? proxima.toISOString() : null, intervaloHoras: config.crawl.intervalHours, ativo: config.crawl.enabled };
}

function parar() { if (timer) clearInterval(timer); }

module.exports = { semearFontes, limparIrrelevantes, executar, agendar, situacao, parar, parseRss, parseFevreLista, parseFevreDetalhe, parsePci, parsePagina };
