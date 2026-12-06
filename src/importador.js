'use strict';
// Importa questões de provas anteriores: texto copiado do PDF da prova + gabarito.
const { parseQuestoes } = require('./content');

const LETRA = (c) => 'ABCDE'.indexOf(String(c).toUpperCase());

/**
 * Gabarito em qualquer um destes formatos:
 *  "1-A 2-C 3-B"  |  "01 A 02 C"  |  "1.A, 2.C"  |  sequência "E E C C A B ..." (na ordem das questões)
 *  ou a tabela da FEVRE: linha de números seguida de linha de letras.
 */
function parseGabarito(texto) {
  const g = {};
  const t = String(texto || '').toUpperCase();
  const pares = [...t.matchAll(/\b(\d{1,3})\s*[-.:)=]?\s*([A-E])\b/g)];
  if (pares.length >= 3) {
    for (const [, n, l] of pares) g[Number(n)] = LETRA(l);
    return g;
  }
  // Tabela: linhas só de números seguidas de linhas só de letras.
  const linhas = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let nums = [];
  for (const l of linhas) {
    if (/^[\d\s]+$/.test(l)) nums = l.split(/\s+/).map(Number);
    else if (/^[A-EX*\s]+$/.test(l) && nums.length) {
      const letras = l.split(/\s+/);
      nums.forEach((n, i) => { if (letras[i] && LETRA(letras[i]) >= 0) g[n] = LETRA(letras[i]); });
      nums = [];
    }
  }
  if (Object.keys(g).length) return g;
  const seq = t.match(/\b[A-E]\b/g) || [];
  seq.forEach((l, i) => { g[i + 1] = LETRA(l); });
  return g;
}

/** Quebra o texto da prova em questões numeradas com alternativas (A) a (E). */
function parseProva(texto, { materia, gabarito = '', fonte = '', nivel = 2, topico = 'Prova anterior' }) {
  const limpo = `\n${String(texto || '').replace(/\r/g, '')}`;
  // Se já estiver no formato do app (### ...), usa o parser padrão.
  if (/^###\s+/m.test(limpo)) return parseQuestoes(limpo, materia);
  const gab = parseGabarito(gabarito);
  const partes = limpo.split(/\n\s*(?:QUEST[ÃA]O\s*)?(\d{1,3})\s*[.)\-–]\s+(?=\S)/i);
  const questoes = [];
  const erros = [];
  for (let i = 1; i < partes.length; i += 2) {
    const numero = Number(partes[i]);
    const corpo = partes[i + 1] || '';
    const pedacos = corpo.split(/\n\s*\(?([A-E])\)\s*|\n\s*([A-E])[.)]\s+/);
    const enunciado = (pedacos[0] || '').replace(/\s+\n/g, '\n').trim();
    const alts = [];
    for (let j = 1; j < pedacos.length; j += 3) {
      const texto = (pedacos[j + 2] || '').replace(/\s+/g, ' ').trim();
      if (texto) alts.push(texto);
    }
    const correta = gab[numero];
    if (!enunciado || alts.length < 2) { erros.push({ indice: numero, problema: 'não achei enunciado e alternativas' }); continue; }
    if (correta === undefined || correta >= alts.length) { erros.push({ indice: numero, problema: 'sem gabarito para esta questão' }); continue; }
    questoes.push({ numero, materia, nivel, topico, enunciado, alternativas: alts, correta, comentario: '', fonte: fonte || 'Prova anterior (importada)', origem: 'importada' });
  }
  return { questoes, erros };
}

module.exports = { parseGabarito, parseProva };
