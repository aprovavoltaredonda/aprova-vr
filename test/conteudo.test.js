'use strict';
require('./helpers');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const content = require('../src/content');

const dir = path.join(__dirname, '..', 'content');
const { concursos, materias } = content.load();
const banco = {};
for (const m of materias) {
  const f = path.join(dir, 'questoes', `${m.id}.md`);
  banco[m.id] = fs.existsSync(f) ? content.parseQuestoes(fs.readFileSync(f, 'utf8'), m.id) : { questoes: [], erros: [] };
}

test('toda matéria tem várias seções de estudo, completas e nos três níveis', () => {
  for (const m of materias) {
    assert.ok(m.secoes.length >= 8, `${m.id} tem só ${m.secoes.length} seções`);
    assert.deepEqual([...new Set(m.secoes.map((s) => s.nivel))].sort(), [1, 2, 3], `${m.id}: faltam níveis`);
    const ids = new Set();
    let nivelAnterior = 1;
    for (const s of m.secoes) {
      const nome = `${m.id}/${s.id}`;
      assert.ok(!ids.has(s.id), `${nome} repetida`);
      ids.add(s.id);
      assert.ok(s.nivel >= nivelAnterior, `${nome} fora da ordem dos níveis`);
      nivelAnterior = s.nivel;
      assert.ok(s.titulo && s.resumo, `${nome} sem título ou resumo`);
      assert.ok(s.palavras >= 700, `${nome} curta demais (${s.palavras} palavras)`);
      assert.ok((s.markdown.match(/^## /gm) || []).length >= 3, `${nome} precisa de pelo menos 3 subtítulos (##)`);
    }
  }
});

test('parseSecao lê o cabeçalho e calcula o tempo de leitura', () => {
  const s = content.parseSecao('---\r\ntitulo: Teste\r\nnivel: 2\r\nresumo: Um resumo\r\n---\r\n## A\r\n' + 'palavra '.repeat(340), '03-teste.md');
  assert.equal(s.id, 'teste');
  assert.equal(s.ordem, 3);
  assert.equal(s.nivel, 2);
  assert.equal(s.resumo, 'Um resumo');
  assert.equal(s.minutos, 2);
  assert.throws(() => content.parseSecao('sem cabeçalho', 'x.md'));
});

test('questões: sem erro de formato, 5 alternativas, gabarito válido, comentário e ids únicos', () => {
  const ids = new Set();
  for (const m of materias) {
    const { questoes, erros } = banco[m.id];
    assert.deepEqual(erros, [], `${m.id}: ${JSON.stringify(erros)}`);
    if (!m.sem_questoes) assert.ok(questoes.length >= 15, `${m.id} tem só ${questoes.length} questões`);
    for (const q of questoes) {
      assert.equal(q.alternativas.length, 5, `${m.id}: ${q.enunciado.slice(0, 50)}`);
      assert.ok(q.correta >= 0 && q.correta < 5);
      assert.ok(q.comentario.length > 10, `${m.id} sem comentário: ${q.enunciado.slice(0, 50)}`);
      assert.ok(!ids.has(q.id), `id repetido ${q.id}`);
      ids.add(q.id);
      assert.equal(new Set(q.alternativas).size, q.alternativas.length, `alternativas repetidas: ${q.enunciado.slice(0, 50)}`);
    }
  }
});

test('gabaritos bem distribuídos entre A e E (nenhuma letra acima de 30%)', () => {
  const cont = [0, 0, 0, 0, 0];
  let total = 0;
  for (const { questoes } of Object.values(banco)) for (const q of questoes) { cont[q.correta]++; total++; }
  for (const c of cont) assert.ok(c / total <= 0.3, `distribuição ${cont}`);
});

test('simulados: matérias existem e o banco tem questões suficientes para o formato da prova', () => {
  const ids = new Set(materias.map((m) => m.id));
  for (const c of concursos) {
    for (const id of c.materias) assert.ok(ids.has(id), `${c.id}: matéria ${id} inexistente`);
    for (const p of c.simulado.composicao) {
      assert.ok(banco[p.materia].questoes.length >= p.qtd, `${c.id}: ${p.materia} tem ${banco[p.materia].questoes.length} < ${p.qtd}`);
    }
  }
});

test('parser de questões aceita alternativa quebrada em duas linhas e rejeita gabarito ausente', () => {
  const md = `### [N2] Teste
Enunciado da questão.
A) primeira
B) segunda que continua
na linha de baixo
C) terceira
Gabarito: B
Comentário: ok

### [N1] Sem gabarito
Outro enunciado
A) x
B) y
`;
  const { questoes, erros } = content.parseQuestoes(md, 'portugues');
  assert.equal(questoes.length, 1);
  assert.equal(questoes[0].alternativas[1], 'segunda que continua na linha de baixo');
  assert.equal(questoes[0].nivel, 2);
  assert.equal(erros[0].problema, 'sem gabarito');
});
