'use strict';
// Carrega concursos, matérias, aulas (markdown) e o banco de questões base (markdown) da pasta content/.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('./config');
const db = require('./db');

const dir = config.contentDir;
let cache = null;

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
}

// Conteúdo de estudo: uma pasta por matéria (content/materias/<id>/), um arquivo por seção ("NN-slug.md"),
// com cabeçalho:
// ---
// titulo: Título da seção
// nivel: 1            (1 Base, 2 Aprofundamento, 3 Avançado)
// resumo: frase curta que aparece no índice
// ---
function parseSecao(texto, arquivo) {
  const m = String(texto).replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Seção sem cabeçalho (---): ${arquivo}`);
  const meta = {};
  for (const linha of m[1].split('\n')) {
    const kv = linha.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  const nome = path.basename(arquivo, '.md');
  const markdown = m[2].trim();
  const palavras = markdown.split(/\s+/).filter(Boolean).length;
  return {
    id: nome.replace(/^\d+[-_]/, ''),
    ordem: parseInt(nome, 10) || 0,
    titulo: meta.titulo || nome,
    nivel: [1, 2, 3].includes(Number(meta.nivel)) ? Number(meta.nivel) : 1,
    resumo: meta.resumo || '',
    markdown,
    palavras,
    minutos: Math.max(1, Math.round(palavras / 170)),
  };
}

function carregarSecoes(materiaId) {
  const pasta = path.join(dir, 'materias', materiaId);
  if (!fs.existsSync(pasta)) {
    // Formato antigo (um arquivo por matéria, dividido em "# Nível N: Título"): cada nível vira uma seção.
    const antigo = `${pasta}.md`;
    if (!fs.existsSync(antigo)) return [];
    return fs.readFileSync(antigo, 'utf8').split(/^# (?=N[ií]vel\s*\d)/m).slice(1).map((parte) => {
      const [cab, ...resto] = parte.split('\n');
      const nivel = Number(cab.match(/\d/)[0]);
      return parseSecao(`---\ntitulo: ${cab.trim()}\nnivel: ${nivel}\nresumo: Texto do nível ${nivel}\n---\n${resto.join('\n')}`, `0${nivel}-nivel-${nivel}.md`);
    });
  }
  return fs.readdirSync(pasta).filter((f) => f.endsWith('.md')).sort()
    .map((f) => parseSecao(fs.readFileSync(path.join(pasta, f), 'utf8'), f));
}

/**
 * Formato das questões (o mesmo aceito pelo importador):
 *
 * ### [N1] Tópico da questão
 * Enunciado, em uma ou mais linhas.
 * A) alternativa
 * B) alternativa
 * C) ...
 * Gabarito: C
 * Comentário: explicação (pode continuar nas linhas seguintes)
 * Fonte: opcional
 */
function parseQuestoes(md, materia) {
  const out = [];
  const erros = [];
  const blocos = md.split(/^###\s+/m).slice(1);
  blocos.forEach((bloco, i) => {
    const linhas = bloco.replace(/\r/g, '').split('\n');
    const cab = linhas.shift().trim();
    const mc = cab.match(/^\[N([1-3])\]\s*(.*)$/i);
    const nivel = mc ? Number(mc[1]) : 1;
    const topico = (mc ? mc[2] : cab).trim();
    const enun = [];
    const alts = [];
    let gabarito = null;
    const coment = [];
    let fonte = null;
    let estado = 'enunciado';
    for (const raw of linhas) {
      const l = raw.trimEnd();
      let m;
      if ((m = l.match(/^\s*\(?([A-Ea-e])[).]\s+(.*)$/)) && estado !== 'comentario' &&
          m[1].toUpperCase().charCodeAt(0) - 65 === alts.length) {
        alts.push(m[2].trim());
        estado = 'alternativas';
      } else if ((m = l.match(/^\s*Gabarito:\s*([A-E])\b/i))) {
        gabarito = m[1].toUpperCase().charCodeAt(0) - 65;
        estado = 'gabarito';
      } else if ((m = l.match(/^\s*Coment[aá]rio:\s*(.*)$/i))) {
        coment.push(m[1]);
        estado = 'comentario';
      } else if ((m = l.match(/^\s*Fonte:\s*(.*)$/i))) {
        fonte = m[1].trim();
        estado = 'fonte';
      } else if (estado === 'enunciado') {
        enun.push(l);
      } else if (estado === 'alternativas' && l.trim() && alts.length) {
        alts[alts.length - 1] += ' ' + l.trim(); // alternativa quebrada em duas linhas
      } else if (estado === 'comentario') {
        coment.push(l);
      }
    }
    const enunciado = enun.join('\n').trim();
    const problema = !enunciado ? 'sem enunciado'
      : alts.length < 2 ? 'menos de 2 alternativas'
      : gabarito === null ? 'sem gabarito'
      : gabarito >= alts.length ? 'gabarito fora das alternativas' : null;
    if (problema) {
      erros.push({ indice: i + 1, topico, problema });
      return;
    }
    const id = `${materia}-${crypto.createHash('sha1').update(enunciado + '|' + alts.join('|')).digest('hex').slice(0, 10)}`;
    out.push({ id, materia, nivel, topico, enunciado, alternativas: alts, correta: gabarito,
      comentario: coment.join('\n').trim(), fonte });
  });
  return { questoes: out, erros };
}

function load() {
  const concursos = readJson('concursos.json');
  const materias = readJson('materias.json');
  for (const m of materias) {
    m.secoes = carregarSecoes(m.id);
    m.concursos = concursos.filter((c) => c.materias.includes(m.id)).map((c) => c.id);
  }
  cache = { concursos, materias };
  return cache;
}

function get() {
  return cache || load();
}

// Sincroniza as questões base com o banco: insere novas, atualiza alteradas e desativa as que saíram dos arquivos.
function syncQuestoes() {
  const { materias } = get();
  const d = db.get();
  const resumo = { inseridas: 0, atualizadas: 0, desativadas: 0, erros: [] };
  const vistos = new Set();
  const upsert = d.prepare(`
    INSERT INTO questoes (id, materia, nivel, topico, enunciado, alternativas, correta, comentario, fonte, origem, ativo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'base', 1)
    ON CONFLICT(id) DO UPDATE SET nivel = excluded.nivel, topico = excluded.topico, correta = excluded.correta,
      comentario = excluded.comentario, fonte = excluded.fonte, ativo = 1`);
  const existe = d.prepare('SELECT 1 FROM questoes WHERE id = ?');
  db.tx(() => {
    for (const m of materias) {
      const f = path.join(dir, 'questoes', `${m.id}.md`);
      if (!fs.existsSync(f)) continue;
      const { questoes, erros } = parseQuestoes(fs.readFileSync(f, 'utf8'), m.id);
      for (const e of erros) resumo.erros.push({ materia: m.id, ...e });
      for (const q of questoes) {
        if (vistos.has(q.id)) continue; // duplicata exata no arquivo
        vistos.add(q.id);
        const ja = existe.get(q.id);
        upsert.run(q.id, q.materia, q.nivel, q.topico, q.enunciado, JSON.stringify(q.alternativas), q.correta,
          q.comentario, q.fonte || 'Questão inédita no estilo da banca (Aprova VR)');
        ja ? resumo.atualizadas++ : resumo.inseridas++;
      }
    }
    const base = d.prepare("SELECT id FROM questoes WHERE origem = 'base' AND ativo = 1").all();
    const off = d.prepare('UPDATE questoes SET ativo = 0 WHERE id = ?');
    for (const { id } of base) if (!vistos.has(id)) { off.run(id); resumo.desativadas++; }
  });
  return resumo;
}

module.exports = { load, get, parseSecao, parseQuestoes, syncQuestoes };
