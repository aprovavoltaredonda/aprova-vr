'use strict';
// Gera questões novas com IA a partir do texto de estudo da matéria e guarda como "IA (revisar)".
const crypto = require('node:crypto');
const db = require('./db');
const llm = require('./llm');
const content = require('./content');
const { norm } = require('./crawler/classify');

// Material de referência para a IA: as seções mais ligadas ao tópico pedido (sem tópico, as do nível pedido primeiro),
// até cerca de 28 mil caracteres.
function referencia(m, topico, nivel) {
  const termos = norm(topico).split(/[^a-z0-9]+/).filter((t) => t.length > 3);
  const pontuar = (s) => {
    if (!termos.length) return s.nivel === Number(nivel) ? 1 : 0;
    const titulo = norm(s.titulo);
    const corpo = norm(s.markdown);
    return termos.reduce((a, t) => a + (titulo.includes(t) ? 10 : 0) + Math.min(10, corpo.split(t).length - 1), 0);
  };
  const ordenadas = m.secoes.map((s) => ({ s, p: pontuar(s) })).sort((a, b) => b.p - a.p || a.s.ordem - b.s.ordem);
  let ref = '';
  for (const { s } of ordenadas) {
    const bloco = `## ${s.titulo} (nível ${s.nivel})\n${s.markdown}\n\n`;
    if (ref && ref.length + bloco.length > 28000) break;
    ref += bloco;
  }
  return ref.slice(0, 28000);
}

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['questoes'],
  properties: {
    questoes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['nivel', 'topico', 'enunciado', 'alternativas', 'correta', 'comentario'],
        properties: {
          nivel: { type: 'integer', description: '1 = básico, 2 = intermediário, 3 = avançado' },
          topico: { type: 'string' },
          enunciado: { type: 'string' },
          alternativas: { type: 'array', items: { type: 'string' }, description: 'Exatamente 5 alternativas, sem a letra na frente.' },
          correta: { type: 'integer', description: 'Índice da alternativa correta, de 0 (A) a 4 (E).' },
          comentario: { type: 'string', description: 'Por que a correta está certa e por que as outras erram, citando artigo de lei quando houver.' },
        },
      },
    },
  },
};

async function gerar({ materia, topico = '', nivel = 2, qtd = 5, estilo = 'FGV' }) {
  const m = content.get().materias.find((x) => x.id === materia);
  if (!m) throw Object.assign(new Error('Matéria inválida'), { status: 400 });
  if (m.sem_questoes) throw Object.assign(new Error('Esta matéria não tem questões objetivas'), { status: 400 });
  const n = Math.max(1, Math.min(10, Number(qtd) || 5));
  const ref = referencia(m, topico, nivel);
  const existentes = db.get().prepare('SELECT enunciado FROM questoes WHERE materia = ? AND ativo = 1 ORDER BY random() LIMIT 25').all(materia)
    .map((r) => `- ${r.enunciado.slice(0, 160)}`).join('\n');
  const system = `Você é elaborador de questões de concursos de carreiras policiais e de guarda municipal no Rio de Janeiro (bancas FGV, Cesgranrio, IBADE, FEVRE).
Escreva questões de múltipla escolha corretas do ponto de vista jurídico e gramatical, com legislação vigente. Cada questão tem exatamente 5 alternativas e só uma correta.
Prefira cobrar a letra da lei e situações práticas do dia a dia policial. Não repita as questões já existentes.`;
  const prompt = `Matéria: ${m.nome}${topico ? `\nTópico: ${topico}` : ''}
Nível desejado: ${nivel} (1 básico, 2 intermediário, 3 avançado)
Estilo da banca: ${estilo}
Quantidade: ${n}

Material de referência da matéria (use como base, mas confira com a legislação vigente):
${ref}

Questões que já existem (não repita):
${existentes || '(nenhuma)'}`;
  const { data, modelo } = await llm.json({ system, prompt, schema: SCHEMA, maxTokens: 16000 });
  const out = [];
  for (const q of data.questoes || []) {
    const alts = (q.alternativas || []).map((a) => String(a).replace(/^\s*\(?[A-Ea-e][).]\s*/, '').trim()).filter(Boolean);
    if (!q.enunciado || alts.length < 4 || !(q.correta >= 0 && q.correta < alts.length)) continue;
    out.push({
      materia, nivel: [1, 2, 3].includes(q.nivel) ? q.nivel : Number(nivel) || 2, topico: q.topico || topico || 'Geral',
      enunciado: q.enunciado.trim(), alternativas: alts, correta: q.correta, comentario: q.comentario || '',
      fonte: `Gerada por IA (${modelo}): revisar`, origem: 'ia',
    });
  }
  return out;
}

function salvar(questoes, origemPadrao = 'importada') {
  const ins = db.get().prepare(`INSERT INTO questoes (id, materia, nivel, topico, enunciado, alternativas, correta, comentario, fonte, origem)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`);
  const validas = new Set(content.get().materias.map((m) => m.id));
  let n = 0;
  db.tx(() => {
    for (const q of questoes) {
      if (!validas.has(q.materia) || !q.enunciado || !Array.isArray(q.alternativas) || q.alternativas.length < 2) continue;
      const correta = Number(q.correta);
      if (!(correta >= 0 && correta < q.alternativas.length)) continue;
      const origem = ['ia', 'importada'].includes(q.origem) ? q.origem : origemPadrao;
      const id = `${q.materia}-${origem === 'ia' ? 'ia' : 'im'}-${crypto.createHash('sha1').update(q.enunciado + '|' + q.alternativas.join('|')).digest('hex').slice(0, 10)}`;
      const r = ins.run(id, q.materia, [1, 2, 3].includes(Number(q.nivel)) ? Number(q.nivel) : 2, q.topico || 'Geral', q.enunciado,
        JSON.stringify(q.alternativas), correta, q.comentario || '', q.fonte || null, origem);
      n += r.changes;
    }
  });
  return n;
}

module.exports = { gerar, salvar, SCHEMA };
