'use strict';
// Configuração por variáveis de ambiente (ou arquivo .env na raiz, lido sem dependências).
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

(function loadDotEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();

const env = process.env;
const num = (v, d) => (v === undefined || v === '' || Number.isNaN(Number(v)) ? d : Number(v));

module.exports = {
  ROOT,
  port: num(env.PORT, 3030),
  dataDir: path.resolve(ROOT, env.DATA_DIR || 'data'),
  contentDir: path.join(ROOT, 'content'),
  // Token do painel de administração. Sem token, a administração só abre a partir do próprio computador.
  adminToken: env.ADMIN_TOKEN || '',
  crawl: {
    enabled: env.CRAWL_ENABLED !== 'false',
    intervalHours: num(env.CRAWL_INTERVAL_HOURS, 3),
    firstRunDelaySec: num(env.CRAWL_FIRST_RUN_DELAY_SEC, 15),
    userAgent: env.CRAWL_USER_AGENT ||
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    timeoutMs: num(env.CRAWL_TIMEOUT_MS, 30000),
    maxPdfMb: num(env.CRAWL_MAX_PDF_MB, 25),
  },
  // IA (opcional): "anthropic", "ollama" ou "none". Em "auto", usa Claude se houver chave; o Ollama só é usado se escolhido
  // explicitamente (modelos locais grandes pesam no PC).
  llm: {
    provider: env.LLM_PROVIDER || 'auto',
    anthropicModel: env.ANTHROPIC_MODEL || 'claude-opus-5-5',
    ollamaUrl: (env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, ''),
    ollamaModel: env.OLLAMA_MODEL || 'gemma3:4b',
  },
  telegram: {
    token: env.TELEGRAM_BOT_TOKEN || '',
    chatId: env.TELEGRAM_CHAT_ID || '',
  },
};
