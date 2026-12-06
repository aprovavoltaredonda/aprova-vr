'use strict';
require('./helpers');
const test = require('node:test');
const assert = require('node:assert/strict');
const db = require('../src/db');
const content = require('../src/content');
const { criarApp } = require('../server');

let base;
let server;
const P = { 'X-Perfil': 'perfil-de-teste-1', 'Content-Type': 'application/json' };
const req = async (caminho, { method = 'GET', body, headers = {} } = {}) => {
  const r = await fetch(base + caminho, { method, headers: { ...P, ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, json: await r.json() };
};

test.before(async () => {
  db.open();
  content.load();
  content.syncQuestoes();
  server = criarApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
test.after(() => { server.close(); db.close(); });

test('sem perfil a API recusa', async () => {
  const r = await fetch(`${base}/materias`);
  assert.equal(r.status, 400);
});

test('treino: sorteia N questões sem gabarito, corrige cada resposta e registra o desempenho', async () => {
  const t = await req('/treino', { method: 'POST', body: { materia: 'ctb', qtd: 5 } });
  assert.equal(t.status, 200);
  assert.equal(t.json.questoes.length, 5);
  assert.equal(t.json.questoes[0].correta, undefined, 'o gabarito não pode ir junto com a questão');
  const q = t.json.questoes[0];
  const r1 = await req(`/sessoes/${t.json.sessao_id}/responder`, { method: 'POST', body: { questao_id: q.id, escolhida: 0 } });
  assert.equal(r1.status, 200);
  assert.equal(typeof r1.json.correta, 'number');
  assert.ok(r1.json.comentario.length > 0);
  // resposta fora da sessão é recusada
  const fora = await req(`/sessoes/${t.json.sessao_id}/responder`, { method: 'POST', body: { questao_id: 'nao-existe', escolhida: 0 } });
  assert.equal(fora.status, 400);
  const fim = await req(`/sessoes/${t.json.sessao_id}/finalizar`, { method: 'POST', body: {} });
  assert.equal(fim.json.respondidas, 1);
  const d = await req('/desempenho');
  assert.equal(d.json.total.respondidas, 1);
  assert.equal(d.json.por_materia[0].materia, 'ctb');
});

test('treino só com as erradas completa com sorteadas quando faltam', async () => {
  const t = await req('/treino', { method: 'POST', body: { materias: ['eca'], qtd: 3, modo: 'erradas' } });
  assert.equal(t.json.questoes.length, 3);
  assert.match(t.json.aviso, /completei/);
});

test('simulado da GMVR: 50 questões no formato do edital, gabarito só no fim', async () => {
  const s = await req('/simulado', { method: 'POST', body: { concurso: 'gm-vr' } });
  assert.equal(s.status, 200);
  assert.equal(s.json.questoes.length, 50);
  assert.equal(s.json.questoes.filter((q) => q.materia === 'portugues').length, 20);
  const q = s.json.questoes[0];
  const naHora = await req(`/sessoes/${s.json.sessao_id}/responder`, { method: 'POST', body: { questao_id: q.id, escolhida: 1 } });
  assert.equal(naHora.status, 400);
  const antes = await req(`/sessoes/${s.json.sessao_id}`);
  assert.equal(antes.json.questoes[0].correta, undefined, 'gabarito escondido antes da entrega');
  const fim = await req(`/sessoes/${s.json.sessao_id}/finalizar`, { method: 'POST', body: { respostas: { [q.id]: 1 }, duracao_seg: 600 } });
  assert.equal(fim.json.total, 50);
  assert.equal(fim.json.respondidas, 1);
  assert.equal(typeof fim.json.questoes[0].correta, 'number');
  // outra pessoa não vê a sessão
  const outro = await req(`/sessoes/${s.json.sessao_id}`, { headers: { 'X-Perfil': 'perfil-de-teste-2' } });
  assert.equal(outro.status, 404);
});

test('matérias e seções: abrir, navegar e marcar como lida', async () => {
  const m = await req('/materias/guardas-municipais');
  assert.ok(m.json.secoes.length >= 8);
  assert.equal(m.json.secoes[0].markdown, undefined, 'o índice não traz o texto');
  const [primeira, segunda] = m.json.secoes;
  const s = await req(`/materias/guardas-municipais/secoes/${primeira.id}`);
  assert.equal(s.json.posicao, 1);
  assert.ok(s.json.secao.markdown.length > 1000);
  assert.equal(s.json.anterior, null);
  assert.equal(s.json.proxima.id, segunda.id);
  const ok = await req(`/materias/guardas-municipais/secoes/${primeira.id}/lida`, { method: 'POST', body: { lida: true } });
  assert.equal(ok.status, 200);
  const lista = await req('/materias');
  assert.equal(lista.json.find((x) => x.id === 'guardas-municipais').secoes.lidas, 1);
  const resumo = await req('/resumo');
  assert.equal(resumo.json.estudo.secoes_lidas, 1);
  assert.equal((await req('/materias/guardas-municipais/secoes/nao-existe')).status, 404);
  assert.equal((await req('/materias/guardas-municipais/secoes/nao-existe/lida', { method: 'POST', body: {} })).status, 404);
});

test('administração exige token', async () => {
  const sem = await req('/admin/estado');
  assert.equal(sem.status, 401);
  const com = await req('/admin/estado', { headers: { 'X-Admin-Token': 'token-de-teste' } });
  assert.equal(com.status, 200);
  assert.equal(com.json.llm.ativo, 'none');
});

test('importar e salvar questões de prova anterior pelo admin', async () => {
  const H = { 'X-Admin-Token': 'token-de-teste' };
  const texto = `1. Pergunta de teste importada?\n(A) um\n(B) dois\n(C) três\n(D) quatro\n(E) cinco`;
  const imp = await req('/admin/questoes/importar', { method: 'POST', headers: H, body: { materia: 'portugues', texto, gabarito: '1-C', fonte: 'Prova teste' } });
  assert.equal(imp.json.questoes.length, 1);
  const salvo = await req('/admin/questoes/salvar', { method: 'POST', headers: H, body: { questoes: imp.json.questoes } });
  assert.equal(salvo.json.salvas, 1);
  const lista = await req('/admin/questoes?origem=importada', { headers: H });
  assert.equal(lista.json[0].fonte, 'Prova teste');
});
