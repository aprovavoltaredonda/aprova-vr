'use strict';
// Camada de IA opcional: Claude (API da Anthropic) ou Ollama local. Sem nenhum dos dois, o app funciona só com regras.
const Anthropic = require('@anthropic-ai/sdk');
const config = require('./config');
const db = require('./db');

let anthropicClient = null;
let ollamaCheck = { at: 0, ok: false, models: [] };

function settings() {
  return {
    provider: db.getConfig('llm_provider', config.llm.provider),
    anthropicModel: db.getConfig('anthropic_model', config.llm.anthropicModel),
    ollamaModel: db.getConfig('ollama_model', config.llm.ollamaModel),
    ollamaUrl: db.getConfig('ollama_url', config.llm.ollamaUrl),
  };
}

const hasAnthropicKey = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

async function checkOllama(url, force = false) {
  if (!force && Date.now() - ollamaCheck.at < 60_000 && ollamaCheck.url === url) return ollamaCheck;
  try {
    const ctrl = AbortSignal.timeout(2500);
    const r = await fetch(`${url}/api/tags`, { signal: ctrl });
    const j = await r.json();
    ollamaCheck = { at: Date.now(), url, ok: r.ok, models: (j.models || []).map((m) => m.name) };
  } catch {
    ollamaCheck = { at: Date.now(), url, ok: false, models: [] };
  }
  return ollamaCheck;
}

async function status(force = false) {
  const s = settings();
  const ol = await checkOllama(s.ollamaUrl, force);
  let ativo = 'none';
  if (s.provider === 'anthropic' && hasAnthropicKey()) ativo = 'anthropic';
  else if (s.provider === 'ollama' && ol.ok) ativo = 'ollama';
  else if (s.provider === 'auto') ativo = hasAnthropicKey() ? 'anthropic' : 'none';
  return {
    escolhido: s.provider,
    ativo,
    modelo: ativo === 'anthropic' ? s.anthropicModel : ativo === 'ollama' ? s.ollamaModel : null,
    anthropic: { chave: hasAnthropicKey(), modelo: s.anthropicModel },
    ollama: { url: s.ollamaUrl, online: ol.ok, modelos: ol.models, modelo: s.ollamaModel },
  };
}

function client() {
  if (!anthropicClient) anthropicClient = new Anthropic({ maxRetries: 2, timeout: 10 * 60 * 1000 });
  return anthropicClient;
}

async function viaAnthropic({ system, prompt, schema, maxTokens, model }) {
  let res;
  try {
    res = await client().beta.messages.create({
      model,
      max_tokens: maxTokens,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      system,
      messages: [{ role: 'user', content: prompt }],
    });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error('Chave da API da Anthropic inválida (ANTHROPIC_API_KEY).');
    if (e instanceof Anthropic.RateLimitError) throw new Error('Limite de uso da API da Anthropic atingido; tente mais tarde.');
    if (e instanceof Anthropic.APIStatusError) throw new Error(`API da Anthropic respondeu ${e.status}: ${e.message}`);
    if (e instanceof Anthropic.APIConnectionError) throw new Error('Sem conexão com a API da Anthropic.');
    throw e;
  }
  if (res.stop_reason === 'refusal') throw new Error('O modelo recusou o pedido.');
  if (res.stop_reason === 'max_tokens') throw new Error('Resposta da IA cortada pelo limite de tamanho.');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { data: JSON.parse(text), modelo: res.model || model };
}

async function viaOllama({ system, prompt, schema, model, url, numCtx }) {
  const r = await fetch(`${url}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20 * 60 * 1000),
    body: JSON.stringify({
      model,
      stream: false,
      format: schema,
      options: { temperature: 0.2, num_ctx: numCtx },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!r.ok) throw new Error(`Ollama respondeu ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return { data: JSON.parse(j.message?.content || '{}'), modelo: `${model} (Ollama)` };
}

/**
 * Pede à IA um JSON no formato do schema.
 * longText: texto grande (edital). No Ollama ele é condensado por `condensar` para caber no contexto local.
 */
async function json({ system, prompt, schema, maxTokens = 16000, longText = '', condensar }) {
  const st = await status();
  const s = settings();
  if (st.ativo === 'anthropic') {
    const full = longText ? `${prompt}\n\n<documento>\n${longText}\n</documento>` : prompt;
    return viaAnthropic({ system, prompt: full, schema, maxTokens, model: s.anthropicModel });
  }
  if (st.ativo === 'ollama') {
    let texto = longText;
    let condensado = false;
    if (texto && texto.length > 24000 && condensar) { texto = condensar(texto, 24000); condensado = true; }
    const full = texto ? `${prompt}\n\n<documento>\n${texto}\n</documento>` : prompt;
    const out = await viaOllama({ system, prompt: full, schema, model: s.ollamaModel, url: s.ollamaUrl, numCtx: 16384 });
    if (condensado) out.modelo += ', texto condensado';
    return out;
  }
  throw new Error('Nenhuma IA configurada. Defina ANTHROPIC_API_KEY ou rode o Ollama (veja o README).');
}

module.exports = { status, json, settings };
