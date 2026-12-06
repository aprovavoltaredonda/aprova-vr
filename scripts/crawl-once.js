'use strict';
// Roda o crawler uma vez, sem subir o servidor: npm run crawl [-- id-da-fonte]
const db = require('../src/db');
const crawler = require('../src/crawler');

(async () => {
  db.open();
  crawler.semearFontes();
  const r = await crawler.executar({ somenteFonte: process.argv[2] || null });
  console.log(`\nNovos itens: ${r.novos} · fontes com erro: ${r.erros}`);
  db.close();
})().catch((e) => { console.error(e); process.exit(1); });
