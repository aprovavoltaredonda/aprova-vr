'use strict';
const crypto = require('node:crypto');
const db = require('./db');
const content = require('./content');

const publica = (q) => ({
  id: q.id, materia: q.materia, nivel: q.nivel, topico: q.topico, enunciado: q.enunciado,
  alternativas: JSON.parse(q.alternativas), origem: q.origem, fonte: q.fonte,
});
const completa = (q) => ({ ...publica(q), correta: q.correta, comentario: q.comentario });

function contagemPorMateria() {
  const rows = db.get().prepare('SELECT materia, nivel, COUNT(*) n FROM questoes WHERE ativo = 1 GROUP BY materia, nivel').all();
  const out = {};
  for (const r of rows) {
    out[r.materia] ??= { total: 0, niveis: { 1: 0, 2: 0, 3: 0 } };
    out[r.materia].total += r.n;
    out[r.materia].niveis[r.nivel] = r.n;
  }
  return out;
}

function topicos(materia) {
  return db.get().prepare('SELECT topico, COUNT(*) n FROM questoes WHERE ativo = 1 AND materia = ? GROUP BY topico ORDER BY topico').all(materia);
}

function selecionar({ perfil, materias, qtd, nivel = 0, modo = 'aleatorio', topico = null, excluir = [] }) {
  const cond = ['q.ativo = 1', `q.materia IN (${materias.map(() => '?').join(',')})`];
  const args = [...materias];
  if (nivel) { cond.push('q.nivel = ?'); args.push(nivel); }
  if (topico) { cond.push('q.topico = ?'); args.push(topico); }
  if (excluir.length) { cond.push(`q.id NOT IN (${excluir.map(() => '?').join(',')})`); args.push(...excluir); }
  if (modo === 'nao-respondidas') {
    cond.push('NOT EXISTS (SELECT 1 FROM respostas r WHERE r.perfil = ? AND r.questao_id = q.id)');
    args.push(perfil);
  } else if (modo === 'erradas') {
    cond.push(`(SELECT r.acertou FROM respostas r WHERE r.perfil = ? AND r.questao_id = q.id ORDER BY r.id DESC LIMIT 1) = 0`);
    args.push(perfil);
  }
  args.push(qtd);
  return db.get().prepare(`SELECT q.* FROM questoes q WHERE ${cond.join(' AND ')} ORDER BY random() LIMIT ?`).all(...args);
}

function criarSessao(perfil, tipo, alvo, questoes) {
  const id = crypto.randomUUID();
  db.get().prepare('INSERT INTO sessoes (id, perfil, tipo, alvo, questoes) VALUES (?, ?, ?, ?, ?)')
    .run(id, perfil, tipo, alvo, JSON.stringify(questoes.map((q) => q.id)));
  return id;
}

function iniciarTreino(perfil, { materia, materias, qtd = 20, nivel = 0, modo = 'aleatorio', topico = null }) {
  const lista = materias?.length ? materias : [materia];
  const validas = new Set(content.get().materias.map((m) => m.id));
  if (!lista.length || lista.some((m) => !validas.has(m))) throw Object.assign(new Error('Matéria inválida'), { status: 400 });
  const n = Math.max(1, Math.min(100, Number(qtd) || 20));
  let qs = selecionar({ perfil, materias: lista, qtd: n, nivel: Number(nivel) || 0, modo, topico });
  let aviso = null;
  if (qs.length < n && modo !== 'aleatorio') {
    const extra = selecionar({ perfil, materias: lista, qtd: n - qs.length, nivel: Number(nivel) || 0, modo: 'aleatorio', topico, excluir: qs.map((q) => q.id) });
    if (extra.length) aviso = `Só havia ${qs.length} questão(ões) no modo escolhido; completei com ${extra.length} sorteada(s).`;
    qs = qs.concat(extra);
  }
  if (!qs.length) throw Object.assign(new Error('Nenhuma questão encontrada com esses filtros.'), { status: 404 });
  if (qs.length < n && !aviso) aviso = `O banco tem ${qs.length} questão(ões) com esses filtros.`;
  const id = criarSessao(perfil, 'treino', lista.join(','), qs);
  return { sessao_id: id, tipo: 'treino', aviso, questoes: qs.map(publica) };
}

function iniciarSimulado(perfil, concursoId) {
  const c = content.get().concursos.find((x) => x.id === concursoId);
  if (!c?.simulado) throw Object.assign(new Error('Concurso sem simulado'), { status: 404 });
  const qs = [];
  const faltas = [];
  for (const parte of c.simulado.composicao) {
    const sel = selecionar({ perfil, materias: [parte.materia], qtd: parte.qtd, excluir: qs.map((q) => q.id) });
    if (sel.length < parte.qtd) faltas.push(`${parte.materia}: ${sel.length}/${parte.qtd}`);
    qs.push(...sel);
  }
  const id = criarSessao(perfil, 'simulado', concursoId, qs);
  return {
    sessao_id: id, tipo: 'simulado', concurso: { id: c.id, nome: c.nome, sigla: c.sigla },
    duracao_min: c.simulado.duracao_min, nota_minima: c.simulado.nota_minima,
    aviso: faltas.length ? `Banco ainda incompleto para o formato real (${faltas.join('; ')}).` : null,
    questoes: qs.map(publica),
  };
}

function sessaoDo(perfil, id) {
  const s = db.get().prepare('SELECT * FROM sessoes WHERE id = ? AND perfil = ?').get(id, perfil);
  if (!s) throw Object.assign(new Error('Sessão não encontrada'), { status: 404 });
  s.ids = JSON.parse(s.questoes);
  return s;
}

function gravarResposta(perfil, sessao, questaoId, escolhida) {
  if (!sessao.ids.includes(questaoId)) throw Object.assign(new Error('Questão fora da sessão'), { status: 400 });
  const q = db.get().prepare('SELECT * FROM questoes WHERE id = ?').get(questaoId);
  if (!q) throw Object.assign(new Error('Questão não encontrada'), { status: 404 });
  const e = Number(escolhida);
  if (!Number.isInteger(e) || e < 0 || e >= JSON.parse(q.alternativas).length) throw Object.assign(new Error('Alternativa inválida'), { status: 400 });
  const acertou = e === q.correta ? 1 : 0;
  db.get().prepare(`INSERT INTO respostas (perfil, sessao_id, questao_id, escolhida, acertou) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(sessao_id, questao_id) WHERE sessao_id IS NOT NULL DO UPDATE SET escolhida = excluded.escolhida, acertou = excluded.acertou`)
    .run(perfil, sessao.id, questaoId, e, acertou);
  return { acertou: Boolean(acertou), correta: q.correta, comentario: q.comentario };
}

function responder(perfil, sessaoId, questaoId, escolhida) {
  const s = sessaoDo(perfil, sessaoId);
  if (s.finalizado_em) throw Object.assign(new Error('Sessão já finalizada'), { status: 409 });
  if (s.tipo === 'simulado') throw Object.assign(new Error('No simulado o gabarito sai só no fim'), { status: 400 });
  return gravarResposta(perfil, s, questaoId, escolhida);
}

function finalizar(perfil, sessaoId, { respostas = {}, duracao_seg = null } = {}) {
  const s = sessaoDo(perfil, sessaoId);
  if (!s.finalizado_em) {
    db.tx(() => {
      for (const [qid, esc] of Object.entries(respostas)) {
        if (esc === null || esc === undefined || esc === '') continue;
        gravarResposta(perfil, s, qid, esc);
      }
      const ac = db.get().prepare('SELECT COALESCE(SUM(acertou), 0) n FROM respostas WHERE sessao_id = ?').get(s.id).n;
      db.get().prepare("UPDATE sessoes SET finalizado_em = datetime('now'), acertos = ?, duracao_seg = ? WHERE id = ?")
        .run(ac, duracao_seg ? Math.round(Number(duracao_seg)) : null, s.id);
    });
  }
  return detalheSessao(perfil, sessaoId);
}

function detalheSessao(perfil, sessaoId) {
  const s = sessaoDo(perfil, sessaoId);
  const d = db.get();
  const resp = new Map(d.prepare('SELECT questao_id, escolhida, acertou FROM respostas WHERE sessao_id = ?').all(s.id).map((r) => [r.questao_id, r]));
  const qs = s.ids.map((id) => d.prepare('SELECT * FROM questoes WHERE id = ?').get(id)).filter(Boolean);
  const porMateria = {};
  for (const q of qs) {
    const r = resp.get(q.id);
    porMateria[q.materia] ??= { total: 0, acertos: 0 };
    porMateria[q.materia].total++;
    if (r?.acertou) porMateria[q.materia].acertos++;
  }
  const finalizada = Boolean(s.finalizado_em);
  return {
    id: s.id, tipo: s.tipo, alvo: s.alvo, criado_em: s.criado_em, finalizado_em: s.finalizado_em,
    duracao_seg: s.duracao_seg, total: qs.length, acertos: s.acertos ?? [...resp.values()].filter((r) => r.acertou).length,
    respondidas: resp.size, por_materia: porMateria,
    questoes: qs.map((q) => {
      const r = resp.get(q.id);
      const base = s.tipo === 'simulado' && !finalizada ? publica(q) : completa(q);
      return { ...base, escolhida: r ? r.escolhida : null, acertou: r ? Boolean(r.acertou) : null };
    }),
  };
}

function desempenho(perfil) {
  const d = db.get();
  const porMateria = d.prepare(`SELECT q.materia, COUNT(*) respondidas, SUM(r.acertou) acertos, COUNT(DISTINCT q.id) distintas
    FROM respostas r JOIN questoes q ON q.id = r.questao_id WHERE r.perfil = ? GROUP BY q.materia`).all(perfil);
  const porTopico = d.prepare(`SELECT q.materia, q.topico, COUNT(*) respondidas, SUM(r.acertou) acertos
    FROM respostas r JOIN questoes q ON q.id = r.questao_id WHERE r.perfil = ? GROUP BY q.materia, q.topico
    HAVING respondidas >= 2 ORDER BY (CAST(acertos AS REAL) / respondidas) ASC, respondidas DESC LIMIT 12`).all(perfil);
  const porDia = d.prepare(`SELECT date(criado_em) dia, COUNT(*) respondidas, SUM(acertou) acertos FROM respostas
    WHERE perfil = ? AND criado_em >= date('now', '-30 day') GROUP BY dia ORDER BY dia`).all(perfil);
  const sessoes = d.prepare(`SELECT id, tipo, alvo, criado_em, finalizado_em, acertos, duracao_seg, json_array_length(questoes) total
    FROM sessoes WHERE perfil = ? ORDER BY criado_em DESC LIMIT 25`).all(perfil);
  const tot = d.prepare('SELECT COUNT(*) n, COALESCE(SUM(acertou), 0) a, COUNT(DISTINCT questao_id) distintas FROM respostas WHERE perfil = ?').get(perfil);
  const erradasAtuais = d.prepare(`SELECT COUNT(*) n FROM (SELECT questao_id, acertou FROM respostas r1 WHERE perfil = ?
    AND id = (SELECT MAX(id) FROM respostas r2 WHERE r2.perfil = r1.perfil AND r2.questao_id = r1.questao_id)) WHERE acertou = 0`).get(perfil).n;
  const secoes = secoesLidas(perfil);
  return { total: { respondidas: tot.n, acertos: tot.a, distintas: tot.distintas, erradas_pendentes: erradasAtuais }, por_materia: porMateria, por_topico: porTopico, por_dia: porDia, sessoes, secoes };
}

// Só conta seções que ainda existem no conteúdo (uma seção renomeada some do progresso).
function secoesLidas(perfil, materia = null) {
  const existe = new Set(content.get().materias.flatMap((m) => m.secoes.map((s) => `${m.id}/${s.id}`)));
  const rows = materia
    ? db.get().prepare('SELECT materia, secao, lida_em FROM secoes_lidas WHERE perfil = ? AND materia = ?').all(perfil, materia)
    : db.get().prepare('SELECT materia, secao, lida_em FROM secoes_lidas WHERE perfil = ?').all(perfil);
  return rows.filter((r) => existe.has(`${r.materia}/${r.secao}`));
}

function marcarSecao(perfil, materia, secao, lida = true) {
  const m = content.get().materias.find((x) => x.id === materia);
  if (!m || !m.secoes.some((s) => s.id === secao)) throw Object.assign(new Error('Seção não encontrada'), { status: 404 });
  if (lida) db.get().prepare('INSERT OR IGNORE INTO secoes_lidas (perfil, materia, secao) VALUES (?, ?, ?)').run(perfil, materia, secao);
  else db.get().prepare('DELETE FROM secoes_lidas WHERE perfil = ? AND materia = ? AND secao = ?').run(perfil, materia, secao);
}

module.exports = { contagemPorMateria, topicos, iniciarTreino, iniciarSimulado, responder, finalizar, detalheSessao, desempenho, secoesLidas, marcarSecao, publica, completa };
