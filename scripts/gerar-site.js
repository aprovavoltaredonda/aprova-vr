'use strict';
// Gera a versão estática do app (pasta site/) para hospedar de graça no GitHub Pages e abrir no celular.
//   npm run site            -> só gera, com o que já está no banco
//   npm run site -- --crawl -> roda a busca de novidades antes (é o que o GitHub Actions faz a cada 3 horas)
// O estudo (matérias, seções, questões) vai em site/dados/estudo.json; as novidades e editais, em site/dados/novidades.json.
// O progresso de cada pessoa fica no próprio aparelho (public/local-api.js).
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const config = require('../src/config');
const db = require('../src/db');
const content = require('../src/content');
const crawler = require('../src/crawler');

const ROOT = config.ROOT;
const SAIDA = path.join(ROOT, 'site');
const VISIVEL = "i.assunto IN ('edital', 'previsao') AND (i.data_pub IS NOT NULL OR i.lido = 0)";
const json = (v) => (v ? JSON.parse(v) : null);

async function main() {
  db.open();
  const { concursos, materias } = content.load();
  const sync = content.syncQuestoes();
  if (sync.erros.length) console.warn('[conteúdo] questões com problema:', sync.erros);
  crawler.semearFontes();
  if (process.argv.includes('--crawl')) {
    const r = await crawler.executar();
    console.log(`Busca de novidades: ${r.novos} novo(s), ${r.erros} fonte(s) com erro`);
  }
  const d = db.get();

  // ---------- estudo ----------
  const questoes = d.prepare('SELECT * FROM questoes WHERE ativo = 1 ORDER BY id').all().map((q) => ({
    id: q.id, materia: q.materia, nivel: q.nivel, topico: q.topico, enunciado: q.enunciado, alternativas: JSON.parse(q.alternativas),
    correta: q.correta, comentario: q.comentario, fonte: q.fonte, origem: q.origem,
  }));
  const estudo = {
    concursos,
    materias: materias.map((m) => ({ ...m, secoes: m.secoes.map(({ id, titulo, nivel, resumo, minutos, markdown }) => ({ id, titulo, nivel, resumo, minutos, markdown })) })),
    questoes,
  };

  // ---------- novidades ----------
  const campos = 'i.id, i.titulo, i.url, i.resumo, i.contexto, i.concurso_id, i.tipo, i.assunto, i.data_pub, i.criado_em, i.lido, i.relevancia';
  const itens = d.prepare(`SELECT ${campos}, f.nome fonte,
      (SELECT e.id FROM editais e WHERE e.url = i.url OR e.item_id = i.id ORDER BY e.id DESC LIMIT 1) edital_id
    FROM itens i LEFT JOIN fontes f ON f.id = i.fonte_id WHERE i.relevancia >= 1 AND ${VISIVEL}`).all();
  const provas = d.prepare("SELECT i.id, i.titulo, i.url, i.concurso_id FROM itens i WHERE i.assunto = 'prova' ORDER BY i.id DESC").all();
  const editais = d.prepare('SELECT * FROM editais ORDER BY id DESC').all().map(({ texto, ...e }) => ({ ...e, resumo_regras: json(e.resumo_regras), resumo_ia: json(e.resumo_ia) }));
  const ultima = d.prepare('SELECT fim, novos, erros FROM execucoes WHERE fim IS NOT NULL ORDER BY id DESC LIMIT 1').get() || null;
  const repo = process.env.GITHUB_REPOSITORY;
  const novidades = {
    gerado_em: new Date().toISOString().slice(0, 19).replace('T', ' '),
    intervalo_horas: config.crawl.intervalHours,
    ultima_execucao: ultima,
    acao_url: repo ? `https://github.com/${repo}/actions/workflows/site.yml` : null,
    itens, provas, editais,
  };

  // ---------- arquivos ----------
  fs.rmSync(SAIDA, { recursive: true, force: true });
  fs.mkdirSync(path.join(SAIDA, 'dados'), { recursive: true });
  fs.mkdirSync(path.join(SAIDA, 'vendor'), { recursive: true });
  const escrever = (rel, dados) => fs.writeFileSync(path.join(SAIDA, rel), dados);
  escrever('dados/estudo.json', JSON.stringify(estudo));
  escrever('dados/novidades.json', JSON.stringify(novidades));
  for (const f of ['app.js', 'local-api.js', 'style.css']) fs.copyFileSync(path.join(ROOT, 'public', f), path.join(SAIDA, f));
  fs.copyFileSync(path.join(ROOT, 'node_modules', 'marked', 'lib', 'marked.umd.js'), path.join(SAIDA, 'vendor', 'marked.js'));

  // Versão = hash do conteúdo do app e do estudo: muda quando algo muda, e o celular baixa de novo.
  const hash = crypto.createHash('sha1');
  for (const f of ['app.js', 'local-api.js', 'style.css', 'dados/estudo.json']) hash.update(fs.readFileSync(path.join(SAIDA, f)));
  const versao = hash.digest('hex').slice(0, 10);

  const icone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1e3a8a"/><path d="M32 8 14 15.5v12C14 39 21.7 48 32 50.5 42.3 48 50 39 50 27.5v-12z" fill="#fff"/><path d="m24 30 5.5 5.5L41 24" stroke="#fbbf24" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  escrever('icone.svg', icone);
  escrever('manifest.webmanifest', JSON.stringify({
    name: 'Aprova VR: Polícia e Guarda Municipal', short_name: 'Aprova VR', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone',
    background_color: '#f8fafc', theme_color: '#1e3a8a', icons: [{ src: 'icone.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  }, null, 2));

  let html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8')
    .replace('href="/style.css"', `href="style.css?v=${versao}"`)
    .replace('<script src="/vendor/marked.js"></script>', `<script src="vendor/marked.js?v=${versao}"></script>\n  <script src="local-api.js?v=${versao}"></script>`)
    .replace('<script src="/app.js"></script>', `<script src="app.js?v=${versao}"></script>\n  <script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');</script>`)
    .replace(/\s*<a href="#\/admin"[^>]*>Admin<\/a>/, '')
    .replace('</title>', '</title>\n  <link rel="manifest" href="manifest.webmanifest">\n  <meta name="theme-color" content="#1e3a8a">\n  <link rel="apple-touch-icon" href="icone.svg">');
  if (!html.includes('local-api.js') || !html.includes('sw.js')) throw new Error('index.html mudou: ajuste scripts/gerar-site.js');
  escrever('index.html', html);

  // Service worker: guarda o app e o estudo para abrir sem internet; as novidades vêm da rede quando há conexão.
  escrever('sw.js', `'use strict';
const CACHE = 'aprova-${versao}';
const BASE = ['./', 'index.html?v=${versao}', 'style.css?v=${versao}', 'vendor/marked.js?v=${versao}', 'local-api.js?v=${versao}', 'app.js?v=${versao}', 'dados/estudo.json', 'dados/novidades.json', 'icone.svg', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const rede = u.pathname.endsWith('/') || u.pathname.endsWith('index.html') || u.pathname.endsWith('novidades.json');
  if (rede) {
    // Primeiro a rede (para pegar versão nova e novidades), e o guardado se estiver sem internet.
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(u.pathname.endsWith('novidades.json') ? 'dados/novidades.json' : e.request, cp)); } return r; })
      .catch(() => caches.match(u.pathname.endsWith('novidades.json') ? 'dados/novidades.json' : e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
  } else {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
  }
});
`);
  escrever('.nojekyll', '');

  // Banco menor para guardar entre as rodadas do GitHub Actions.
  d.prepare("DELETE FROM execucoes WHERE id NOT IN (SELECT id FROM execucoes ORDER BY id DESC LIMIT 50)").run();
  db.close();
  const tam = (rel) => `${Math.round(fs.statSync(path.join(SAIDA, rel)).size / 1024)} KB`;
  console.log(`Site gerado em ${SAIDA} (versão ${versao})`);
  console.log(`  estudo: ${materias.length} matérias, ${questoes.length} questões, ${tam('dados/estudo.json')}`);
  console.log(`  novidades: ${itens.length} itens, ${editais.length} editais, ${tam('dados/novidades.json')}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
