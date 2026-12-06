'use strict';
require('./helpers');
const test = require('node:test');
const assert = require('node:assert/strict');
const { resumoRegras, condensar } = require('../src/editais');
const { parseGabarito, parseProva } = require('../src/importador');

const EDITAL = `MUNICÍPIO DE VOLTA REDONDA
CONCURSO PÚBLICO PARA A SECRETARIA DA GUARDA MUNICIPAL - EDITAL Nº 003/2018
1.1. O presente Concurso Público realizar-se-á sob organização da Fundação Educacional de Volta Redonda (FEVRE).
SGM 001 – Guarda Municipal 7 2 1 10 Ensino Médio Carteira Nacional de Habilitação 220 horas R$ 954,00
g) Ter a idade mínima de 18 anos completos e o máximo de 40 anos, na data da investidura;
4.1. As inscrições de candidatos serão realizadas a partir das 15 horas do dia 3 de dezembro de 2018 até às 15 horas do dia 17 de dezembro de 2018, exclusivamente via internet.
4.2.1. A Taxa de Inscrição terá o valor de R$ 70,00 (setenta reais).
8.1. O presente concurso é composto pelas seguintes etapas de avaliação:
a) Prova objetiva, de múltipla escolha, classificatória e eliminatória;
b) Teste de Aptidão Física, eliminatória;
c) Avaliação Psicológica, eliminatória;
d) Investigação Social, eliminatória.
9. Da prova objetiva:
9.1. A prova objetiva será realizada às 9h, no dia 13 de janeiro de 2019.
ANEXO V: CONTEÚDO PROGRAMÁTICO
1. Língua Portuguesa
2.1. Código de Trânsito Brasileiro: Lei n.º 9.503 de 23/09/97
2.7. Lei Federal 13.022/2014, Estatuto Geral das Guardas Municipais;
2.11. Lei Federal nº 11340 de 7 de agosto de 2006 (Maria da Penha).`;

test('resumo por regras extrai banca, datas, taxa, etapas e matérias', () => {
  const r = resumoRegras(EDITAL);
  assert.ok(r.bancas.includes('FEVRE'));
  assert.deepEqual(r.inscricoes, { inicio: '3 de dezembro de 2018', fim: '17 de dezembro de 2018' });
  assert.equal(r.taxa, 'R$ 70,00');
  assert.equal(r.data_prova, '13 de janeiro de 2019');
  assert.equal(r.etapas.length, 4);
  assert.match(r.idade, /18 anos/);
  assert.ok(r.remuneracao.some((x) => x.includes('954,00')));
  for (const m of ['portugues', 'ctb', 'guardas-municipais', 'legislacao-especial']) assert.ok(r.materias_app.includes(m), m);
  assert.match(r.conteudo_programatico, /^CONTEÚDO PROGRAMÁTICO/);
});

test('condensar mantém o começo e o conteúdo programático dentro do limite', () => {
  const longo = 'x'.repeat(50000) + '\nCONTEÚDO PROGRAMÁTICO\n1. Língua Portuguesa\n' + 'y'.repeat(20000);
  const c = condensar(longo, 24000);
  assert.ok(c.length <= 24100);
  assert.match(c, /CONTEÚDO PROGRAMÁTICO/);
});

test('gabarito: pares, tabela da FEVRE e sequência simples', () => {
  assert.deepEqual(parseGabarito('1-A 2-C 3-E'), { 1: 0, 2: 2, 3: 4 });
  const tabela = `1 2 3 4 5\nE E C C C\n6 7 8\nA B E`;
  assert.deepEqual(parseGabarito(tabela), { 1: 4, 2: 4, 3: 2, 4: 2, 5: 2, 6: 0, 7: 1, 8: 4 });
  assert.deepEqual(parseGabarito('B D A'), { 1: 1, 2: 3, 3: 0 });
});

test('importa prova numerada com alternativas (A) a (E)', () => {
  const prova = `Leia o texto.
01. Qual é a capital do RJ?
(A) Niterói
(B) Rio de Janeiro
(C) Volta Redonda
(D) Petrópolis
(E) Campos
02. Quanto é 2 + 2?
A) 3
B) 4
C) 5
D) 6
E) 7
03. Questão sem alternativas legíveis`;
  const { questoes, erros } = parseProva(prova, { materia: 'portugues', gabarito: '1-B 2-B 3-A' });
  assert.equal(questoes.length, 2);
  assert.equal(questoes[0].alternativas[questoes[0].correta], 'Rio de Janeiro');
  assert.equal(questoes[1].alternativas[questoes[1].correta], '4');
  assert.equal(erros.length, 1);
});
