'use strict';
// Baixa editais, extrai o texto do PDF e gera dois resumos: um por regras (sempre) e outro por IA (se houver).
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const cheerio = require('cheerio');
const db = require('./db');
const config = require('./config');
const llm = require('./llm');
const { fetchRaw, decode, charsetFrom, isPdf } = require('./crawler/fetch');
const { norm } = require('./crawler/classify');

const BANCAS = ['Fundação Getulio Vargas', 'FGV', 'Cebraspe', 'CESPE', 'Cesgranrio', 'IBADE', 'FEVRE', 'Fundação Educacional de Volta Redonda',
  'IDECAN', 'Instituto AOCP', 'AOCP', 'VUNESP', 'FCC', 'Fundação Carlos Chagas', 'IBFC', 'Consulplan', 'IBAM', 'Instituto Selecon', 'SELECON',
  'CEPERJ', 'IBDO', 'Instituto Access', 'FUNCAB', 'Exatus', 'Objetiva Concursos', 'Quadrix', 'Fundatec', 'FUNRIO', 'Legalle', 'IDIB', 'Avança SP', 'Instituto Consulplan', 'NC-UFPR', 'Fundep', 'IADES'];

// Matérias do app reconhecidas no conteúdo programático (para ligar o edital ao estudo).
const MAPA_MATERIAS = [
  ['portugues', /lingua portuguesa|portugues/],
  ['matematica', /matematica|raciocinio logico/],
  ['informatica', /informatica/],
  ['constitucional', /constituicao federal|direito constitucional/],
  ['administrativo', /direito administrativo/],
  ['penal', /direito penal|codigo penal|decreto-lei (n[º.° ]*)?2\.?848/],
  ['processo-penal', /processo penal|processual penal/],
  ['legislacao-especial', /abuso de autoridade|tortura|maria da penha|11\.?340|11\.?343|drogas|algemas|desarmamento|hediondo/],
  ['direitos-humanos', /direitos humanos/],
  ['eca', /crianca e (do )?adolescente|8\.?069/],
  ['ctb', /codigo de transito|9\.?503/],
  ['guardas-municipais', /13\.?022|guardas? municipa/],
  ['legislacao-pmerj', /policia militar|443\/1981|decreto-lei (n[º.° ]*)?667/],
  ['redacao', /redacao|discursiva/],
];

const DATA = String.raw`(?:\d{1,2}(?:º|°)?\s+de\s+[a-zçã]+\s+de\s+\d{4}|\d{2}\/\d{2}\/\d{4})`;

function limpa(t) {
  return t.replace(/\r/g, '').replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function unicos(arr, max = 10) {
  const seen = new Set();
  const out = [];
  for (const a of arr) {
    const k = norm(a).replace(/\s+/g, ' ').trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(a.trim());
    if (out.length >= max) break;
  }
  return out;
}

// Seção do conteúdo programático: última ocorrência do título (normalmente o anexo), até o próximo ANEXO ou o fim.
function secaoConteudo(texto) {
  const rx = /conte[úu]do program[áa]tico|programa das (provas|disciplinas)|conte[úu]dos? das provas/gi;
  let ultimo = -1;
  let m;
  while ((m = rx.exec(texto))) ultimo = m.index;
  if (ultimo < 0) return '';
  let resto = texto.slice(ultimo);
  const prox = resto.slice(30).search(/\n\s*ANEXO\s+[IVX\d]+/);
  if (prox > 0) resto = resto.slice(0, prox + 30);
  return resto.slice(0, 20000).trim();
}

function resumoRegras(textoBruto) {
  const texto = limpa(textoBruto);
  const plano = texto.replace(/\n/g, ' ');
  const n = norm(plano);
  const r = {};

  r.titulo = texto.split('\n').map((l) => l.trim()).filter((l) => l.length > 3).slice(0, 4).join(' · ').slice(0, 240);

  r.bancas = unicos(BANCAS.filter((b) => new RegExp(`\\b${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(plano)), 3);

  const salarios = [];
  for (const m of plano.matchAll(/([^.;]{0,90}(?:vencimento|remunera[çc][ãa]o|sal[áa]rio|subs[íi]dio|bolsa)[^.;]{0,90}?R\$\s*[\d.]+,\d{2})/gi)) salarios.push(m[1]);
  if (!salarios.length) {
    for (const m of plano.matchAll(/([^.;]{0,70}R\$\s*[\d.]+,\d{2})/g)) if (!/taxa|inscri/i.test(m[1])) salarios.push(m[1]);
  }
  r.remuneracao = unicos(salarios, 4);

  const taxa = plano.match(/taxa de inscri[çc][ãa]o[\s\S]{0,120}?(R\$\s*[\d.]+,\d{2})/i);
  r.taxa = taxa ? taxa[1].replace(/\s+/g, ' ') : null;

  const insc = plano.match(new RegExp(String.raw`inscri[çc][õo]es[^.]{0,220}?(${DATA})[^.]{0,120}?(?:at[ée]|a)\s[^.]{0,80}?(${DATA})`, 'i'));
  r.inscricoes = insc ? { inicio: insc[1], fim: insc[2] } : null;

  const prova = plano.match(new RegExp(String.raw`prova(?:s)? objetiva(?:s)?[^.]{0,160}?(${DATA})`, 'i'));
  r.data_prova = prova ? prova[1] : null;

  const vagas = [];
  for (const m of plano.matchAll(/([^.;]{0,60}\b\d{1,5}\s*\(?[a-z ]*\)?\s*vagas?\b[^.;]{0,80})/gi)) vagas.push(m[1]);
  r.vagas = unicos(vagas, 5);

  r.escolaridade = unicos([...n.matchAll(/ensino (fundamental|medio|superior)( completo)?|nivel (medio|superior|fundamental)/g)].map((m) => m[0]), 3);

  const idade = plano.match(/(?<![a-zà-ú])idade (m[íi]nima|m[áa]xima|entre|limite)[^.;]{0,150}/i);
  r.idade = idade ? idade[0] : null;

  // Etapas: itens "a) ... b) ..." logo após a frase que anuncia as etapas.
  const ie = texto.search(/(seguintes etapas|composto pelas seguintes|constar[áa] (das|de) seguintes|etapas do concurso|fases do concurso)/i);
  r.etapas = [];
  if (ie >= 0) {
    const trecho = texto.slice(ie, ie + 2500).split('\n').slice(1);
    let atual = null;
    let tipoMarcador = null;
    const tipoDe = (s) => (/^\d/.test(s) ? 'num' : /^[IVX]+$/.test(s) && s.length > 1 ? 'romano' : 'letra');
    for (const l of trecho) {
      const m = l.match(/^\s*([a-h]|[IVX]{1,4}|\d{1,2})[).–-]\s+(.*)/);
      if (m && tipoMarcador && tipoDe(m[1]) !== tipoMarcador) break; // começou outra seção (ex.: "9. Da prova objetiva")
      if (m) { tipoMarcador ??= tipoDe(m[1]); if (atual) r.etapas.push(atual); atual = m[2]; }
      else if (atual && l.trim() && !/^\d+\.\d+/.test(l.trim())) atual += ' ' + l.trim();
      else if (atual) break;
      if (r.etapas.length >= 10) break;
    }
    if (atual && r.etapas.length < 10) r.etapas.push(atual);
    r.etapas = r.etapas.map((e) => e.replace(/\s+/g, ' ').slice(0, 300));
  }

  // Datas do cronograma: linhas com data.
  const datas = [];
  for (const l of texto.split('\n')) {
    if (new RegExp(DATA, 'i').test(l) && l.length < 220 && !/\b(lei|decreto|portaria|resolu[çc][ãa]o)\b/i.test(l)) datas.push(l);
  }
  r.datas = unicos(datas, 25);

  r.conteudo_programatico = secaoConteudo(texto);
  const cn = norm(r.conteudo_programatico || plano);
  r.materias_app = MAPA_MATERIAS.filter(([, rx]) => rx.test(cn)).map(([id]) => id);

  const nq = plano.match(/(\d{2,3})\s*\(?[a-z ]*\)?\s*quest[õo]es/i);
  r.total_questoes = nq ? Number(nq[1]) : null;
  return r;
}

// Para IA local com pouco contexto: começo do edital + seção do conteúdo programático.
function condensar(texto, max) {
  const cp = secaoConteudo(texto).slice(0, Math.floor(max * 0.4));
  const inicio = texto.slice(0, max - cp.length - 200);
  return `${inicio}\n\n[... trecho omitido ...]\n\n${cp}`;
}

const SCHEMA_RESUMO = {
  type: 'object',
  additionalProperties: false,
  required: ['resumo', 'orgao', 'banca', 'cargos', 'inscricoes', 'datas_importantes', 'etapas', 'prova_objetiva', 'taf', 'requisitos', 'conteudo_programatico', 'pontos_de_atencao'],
  properties: {
    resumo: { type: 'string', description: 'Resumo direto em 3 a 5 frases.' },
    orgao: { type: 'string' },
    banca: { type: 'string' },
    cargos: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['cargo', 'vagas', 'escolaridade', 'remuneracao'],
        properties: { cargo: { type: 'string' }, vagas: { type: 'string' }, escolaridade: { type: 'string' }, remuneracao: { type: 'string' } },
      },
    },
    inscricoes: {
      type: 'object', additionalProperties: false, required: ['periodo', 'taxa', 'onde'],
      properties: { periodo: { type: 'string' }, taxa: { type: 'string' }, onde: { type: 'string' } },
    },
    datas_importantes: {
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['evento', 'data'], properties: { evento: { type: 'string' }, data: { type: 'string' } } },
    },
    etapas: { type: 'array', items: { type: 'string' } },
    prova_objetiva: {
      type: 'object', additionalProperties: false, required: ['total_questoes', 'distribuicao', 'criterio_aprovacao'],
      properties: {
        total_questoes: { type: 'string' },
        distribuicao: {
          type: 'array',
          items: { type: 'object', additionalProperties: false, required: ['disciplina', 'questoes'], properties: { disciplina: { type: 'string' }, questoes: { type: 'string' } } },
        },
        criterio_aprovacao: { type: 'string' },
      },
    },
    taf: { type: 'array', items: { type: 'string' } },
    requisitos: { type: 'array', items: { type: 'string' } },
    conteudo_programatico: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false, required: ['disciplina', 'topicos'],
        properties: { disciplina: { type: 'string' }, topicos: { type: 'array', items: { type: 'string' } } },
      },
    },
    pontos_de_atencao: { type: 'array', items: { type: 'string' }, description: 'Novidades, mudanças, exigências que eliminam candidatos, leis revogadas citadas etc.' },
  },
};

const SYSTEM_RESUMO = `Você resume editais de concursos públicos brasileiros para candidatos de carreiras policiais e de guarda municipal.
Use somente informações que estão no documento; quando algo não constar, escreva "não informado". Não invente datas, valores ou números.
Escreva em português do Brasil, de forma objetiva. Em pontos_de_atencao, destaque o que pode eliminar o candidato, prazos curtos, mudanças em relação a editais anteriores e leis citadas que já foram revogadas (por exemplo, a Lei 4.898/65 foi substituída pela Lei 13.869/2019).`;

async function resumirComIA(texto, titulo) {
  return llm.json({
    system: SYSTEM_RESUMO,
    prompt: `Resuma o edital abaixo ("${titulo}") preenchendo o formato pedido. Liste o conteúdo programático completo, disciplina por disciplina.`,
    schema: SCHEMA_RESUMO,
    longText: texto,
    condensar,
  });
}

async function extrairTexto(url) {
  const { buffer, contentType } = await fetchRaw(url, { maxBytes: config.crawl.maxPdfMb * 1024 * 1024, timeoutMs: 90000 });
  if (isPdf(buffer, contentType)) {
    const d = await pdfParse(buffer);
    return { texto: d.text, paginas: d.numpages, tipo: 'pdf' };
  }
  const html = decode(buffer, charsetFrom(contentType, buffer));
  const $ = cheerio.load(html);
  $('script,style,nav,header,footer,noscript').remove();
  return { texto: $('body').text(), paginas: null, tipo: 'html' };
}

function registrar({ url, titulo, concurso_id, item_id = null }) {
  const d = db.get();
  d.prepare(`INSERT INTO editais (url, titulo, concurso_id, item_id) VALUES (?, ?, ?, ?)
             ON CONFLICT(url) DO NOTHING`).run(url, titulo, concurso_id, item_id);
  return d.prepare('SELECT * FROM editais WHERE url = ?').get(url);
}

/** Processa um edital: texto + resumo por regras + (se possível) resumo por IA. */
async function processar(id, { comIA = true, log = () => {} } = {}) {
  const d = db.get();
  const ed = d.prepare('SELECT * FROM editais WHERE id = ?').get(id);
  if (!ed) throw new Error('Edital não encontrado');
  try {
    let texto = ed.texto;
    if (!texto) {
      const ex = await extrairTexto(ed.url);
      texto = limpa(ex.texto);
      if (texto.replace(/\s/g, '').length < 200) {
        throw new Error('O arquivo não tem texto pesquisável (provavelmente é uma imagem digitalizada).');
      }
      d.prepare("UPDATE editais SET texto = ?, paginas = ?, atualizado_em = datetime('now') WHERE id = ?").run(texto, ex.paginas, id);
    }
    const regras = resumoRegras(texto);
    d.prepare("UPDATE editais SET resumo_regras = ?, status = 'pronto', erro = NULL, atualizado_em = datetime('now') WHERE id = ?")
      .run(JSON.stringify(regras), id);
    log(`Edital resumido por regras: ${ed.titulo}`);
    if (comIA) {
      const st = await llm.status();
      if (st.ativo !== 'none') {
        try {
          const { data, modelo } = await resumirComIA(texto, ed.titulo);
          d.prepare("UPDATE editais SET resumo_ia = ?, resumo_ia_modelo = ?, atualizado_em = datetime('now') WHERE id = ?")
            .run(JSON.stringify(data), modelo, id);
          log(`Resumo por IA pronto (${modelo}): ${ed.titulo}`);
        } catch (e) {
          d.prepare("UPDATE editais SET erro = ?, atualizado_em = datetime('now') WHERE id = ?").run(`IA: ${e.message}`, id);
          log(`IA falhou no edital ${ed.titulo}: ${e.message}`);
        }
      }
    }
  } catch (e) {
    d.prepare("UPDATE editais SET status = 'erro', erro = ?, atualizado_em = datetime('now') WHERE id = ?").run(e.message, id);
    log(`Erro no edital ${ed.titulo}: ${e.message}`);
  }
  return d.prepare('SELECT * FROM editais WHERE id = ?').get(id);
}

module.exports = { resumoRegras, condensar, registrar, processar, extrairTexto, secaoConteudo, SCHEMA_RESUMO };
