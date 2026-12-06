'use strict';
require('./helpers');
const test = require('node:test');
const assert = require('node:assert/strict');
const { classificar, tipoDocumento } = require('../src/crawler/classify');
const crawler = require('../src/crawler');
const { decode, charsetFrom } = require('../src/crawler/fetch');

test('classificação: guarda de Volta Redonda, PMERJ, PCERJ e descartes', () => {
  assert.equal(classificar('Concurso da Guarda Municipal de Volta Redonda é homologado').concurso_id, 'gm-vr');
  assert.equal(classificar('CONCURSO PÚBLICO PARA PROVIMENTO DO QUADRO PERMANENTE DE PESSOAL DA SGM - EDITAL 003/2018', { exigirTermoConcurso: false }).concurso_id, 'gm-vr');
  assert.equal(classificar('Concurso PMERJ: Cesgranrio é contratada; edital iminente!').concurso_id, 'pmerj');
  assert.equal(classificar('Concurso Polícia Civil RJ: FGV é a banca; edital iminente!').concurso_id, 'pcerj');
  assert.equal(classificar('Concurso Público para o Corpo de Bombeiros Militar do Estado do Rio de Janeiro').concurso_id, 'outros');
  // sem termo de concurso: notícia comum da guarda não entra
  assert.equal(classificar('Guarda Municipal de Volta Redonda começa a utilizar coletes à prova de balas').relevante, false);
  // concurso de outro estado
  assert.equal(classificar('Concurso Público para a Polícia Militar do Estado de São Paulo - Cabo PM 2022').relevante, false);
  // concurso de VR sem relação com segurança
  assert.equal(classificar('Concurso para a Secretaria Municipal de Saúde de Volta Redonda').relevante, false);
});

test('tipo de documento publicado na página do concurso', () => {
  assert.equal(tipoDocumento('EDITAL'), 'edital');
  assert.equal(tipoDocumento('TERMO ADITIVO Nº 001'), 'edital');
  assert.equal(tipoDocumento('ERRATA Nº 001'), 'edital');
  assert.equal(tipoDocumento('RESULTADO DA PROVA OBJETIVA'), 'documento');
  assert.equal(tipoDocumento('CONVOCAÇÃO PARA GUARDA MUNICIPAL - 2024'), 'documento');
  assert.equal(tipoDocumento('RESPOSTAS À IMPUGNAÇÃO: EDITAL Nº 03/2026-SMA'), 'documento');
});

test('parser da capa da FEVRE usa o texto do parágrafo quando o link é "Clique aqui"', () => {
  const html = `<div class="coluna"><p>CONCURSO PÚBLICO PARA PROVIMENTO DO QUADRO PERMANENTE DE PESSOAL DA SGM - EDITAL 003/2018<br />
    <a href="/fevre/mod/concursopublico/mod/concurso/?id=146">Clique aqui</a><br /></p></div>`;
  const [c] = crawler.parseFevreLista(html, 'https://www.fevre.com.br/concursopublico/');
  assert.equal(c.id, '146');
  assert.match(c.titulo, /SGM - EDITAL 003\/2018/);
  assert.equal(c.url, 'https://www.fevre.com.br/fevre/mod/concursopublico/mod/concurso/?id=146');
});

test('parser da página de concurso da FEVRE lista os documentos', () => {
  const html = `<div id="view-noticia">CONCURSO X Ano: 2026 Inscrições: Inicio dia 29/06/2026 às 12:00 - Término dia 27/07/2026 às 12:00 EDITAL
    <a href="/fevre/mod/concursopublico/mod/restrito/concurso/concursos/edital_file.php?id=243">EDITAL</a>
    <a href="/fevre/mod/concursopublico/mod/restrito/publicacao/arquivos/arquivo.php?id=1">- Gabarito</a>
    <a href="/outra">Contato</a></div>`;
  const { docs, inscricoes } = crawler.parseFevreDetalhe(html, 'https://www.fevre.com.br/x/');
  assert.equal(docs.length, 2);
  assert.equal(docs[1].titulo, 'Gabarito');
  assert.match(inscricoes, /29\/06\/2026/);
});

test('parser da PCI filtra por UF', () => {
  const bloco = (uf, titulo) => `<div class="da" data-url="https://www.pciconcursos.com.br/noticias/x-${uf}">
    <div class="ca"><a href="https://www.pciconcursos.com.br/noticias/x-${uf}" title="${titulo}">Órgão</a></div>
    <div class="cc">${uf}</div><div class="cd">100 vagas até R$ 5.000,00</div><div class="ce"><span>14/12/2026</span></div></div>`;
  const itens = crawler.parsePci(bloco('RJ', 'Prefeitura de São Gonçalo abre concurso para Guarda Municipal') + bloco('SP', 'Outro'), 'https://www.pciconcursos.com.br/', { uf: ['RJ'] });
  assert.equal(itens.length, 1);
  assert.match(itens[0].resumo, /Inscrições até 14\/12\/2026/);
});

test('parser de RSS (Google Notícias)', () => {
  const xml = `<rss><channel><item><title>Concurso PMERJ: edital sai em 2027 - Folha</title><link>https://news.google.com/x</link>
    <pubDate>Mon, 09 Nov 2026 08:00:00 GMT</pubDate><source url="https://folha">Folha</source></item></channel></rss>`;
  const [it] = crawler.parseRss(xml);
  assert.equal(it.url, 'https://news.google.com/x');
  assert.equal(it.data_pub, '2026-11-09T08:00:00.000Z');
  assert.equal(it.resumo, 'Fonte: Folha');
});

test('decodifica páginas em ISO-8859-1 (como a da FEVRE)', () => {
  const buf = Buffer.from([0x43, 0x6f, 0x6e, 0x63, 0x75, 0x72, 0x73, 0x6f, 0x20, 0x50, 0xfa, 0x62, 0x6c, 0x69, 0x63, 0x6f]);
  assert.equal(decode(buf, charsetFrom('text/html; charset=iso-8859-1', buf)), 'Concurso Público');
});

test('assunto: só entra edital publicado e previsão de concurso; convocação, resultado e dicas saem', () => {
  const { assunto } = require('../src/crawler/classify');
  const casos = {
    edital: [
      'Concurso Guarda Municipal Volta Redonda RJ: SAIU O EDITAL! - Blog',
      'Inscrições para concurso da Guarda Municipal estão abertas - Prefeitura de Volta Redonda',
      'Edital PMERJ é publicado com 2 mil vagas; inscrição encerrada!',
      'Concurso Pmerj: veja retificação do edital de soldado e novo cronograma!',
      'TERMO ADITIVO Nº 001',
    ],
    previsao: [
      'Concurso Pmerj oficial: Cesgranrio é contratada e edital para 100 vagas já pode ser divulgado',
      'Concurso Polícia Civil RJ: 414 vagas autorizadas; edital em breve!',
      'Concurso PMERJ: "autorizei para o segundo semestre", diz Castro',
      'Concurso PC RJ: banca é definida para edital com 329 vagas',
    ],
    null: [
      'CONVOCAÇÃO POSSE - DECISÃO JUDICIAL ITALO AUGUSTO',
      'RECLASSIFICAÇÃO DO RESULTADO FINAL POR MEDIDA JUDICIAL- 15/07/2026',
      'Prefeitura de Volta Redonda convoca aprovados em concurso para Guarda Municipal',
      'Concurso da Guarda Municipal de Volta Redonda é homologado',
      'Concurso Pmerj: sai edital de convocação para as provas objetivas',
      'Concurso PC RJ: Resultado final publicado. Confira o nome dos aprovados!',
      'Concurso Pmerj: quanto ganha um soldado?',
      'Novo concurso Pmerj: veja o que estudar para soldado',
      'Gabarito',
    ],
  };
  for (const [esperado, titulos] of Object.entries(casos)) {
    for (const t of titulos) assert.equal(String(assunto(t)), esperado, t);
  }
  assert.equal(assunto('Prefeitura de Itatiaia - RJ', 'edital'), 'edital', 'item de lista de concursos abertos');
  assert.equal(assunto('Resultado final - Prefeitura de Itatiaia', 'edital'), null);
});

test('limpeza: apaga do banco o que ficou fora do assunto e mantém provas anteriores', () => {
  const db = require('../src/db');
  const d = db.get();
  const ins = d.prepare("INSERT INTO itens (url, titulo, tipo, relevancia) VALUES (?, ?, ?, 3)");
  ins.run('https://x/1', 'CONVOCAÇÃO PARA POSSE - TELEGRAMA GMVR', 'documento');
  ins.run('https://x/2', 'Concurso PMERJ: sai edital com 2 mil vagas para soldados', 'noticia');
  ins.run('https://x/3', 'Guarda Municipal: prefeitura volta redonda fevre 2008', 'prova');
  assert.equal(crawler.limparIrrelevantes(), 1);
  const rows = d.prepare('SELECT url, assunto FROM itens ORDER BY url').all().map((r) => ({ ...r }));
  assert.deepEqual(rows, [{ url: 'https://x/2', assunto: 'edital' }, { url: 'https://x/3', assunto: 'prova' }]);
});
