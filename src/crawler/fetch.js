'use strict';
const config = require('../config');

function charsetFrom(contentType, buf) {
  const m = /charset=([\w-]+)/i.exec(contentType || '');
  if (m) return m[1].toLowerCase();
  const head = buf.subarray(0, 4096).toString('latin1');
  const mm = /<meta[^>]+charset=["']?([\w-]+)/i.exec(head);
  if (mm) return mm[1].toLowerCase();
  if (/encoding=["']([\w-]+)/i.test(head)) return /encoding=["']([\w-]+)/i.exec(head)[1].toLowerCase();
  return 'utf-8';
}

function decode(buf, charset) {
  // ISO-8859-1 declarado quase sempre é Windows-1252 na prática (aspas, travessão etc.).
  const cs = /^(iso-8859-1|latin-?1|us-ascii)$/.test(charset) ? 'windows-1252' : charset;
  try {
    return new TextDecoder(cs).decode(buf);
  } catch {
    return new TextDecoder('utf-8').decode(buf);
  }
}

async function fetchRaw(url, { timeoutMs = config.crawl.timeoutMs, maxBytes = 15 * 1024 * 1024, accept } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': config.crawl.userAgent,
        'Accept': accept || 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf;q=0.9,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
    const len = Number(res.headers.get('content-length') || 0);
    if (len && len > maxBytes) throw new Error(`Arquivo grande demais (${Math.round(len / 1e6)} MB)`);
    const chunks = [];
    let total = 0;
    for await (const chunk of res.body) {
      total += chunk.length;
      if (total > maxBytes) throw new Error(`Arquivo grande demais (> ${Math.round(maxBytes / 1e6)} MB)`);
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    return { buffer, contentType: res.headers.get('content-type') || '', finalUrl: res.url || url };
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`Tempo esgotado ao acessar ${url}`);
    throw e;
  } finally {
    clearTimeout(t);
  }
}

async function fetchText(url, opts) {
  const r = await fetchRaw(url, opts);
  return { ...r, text: decode(r.buffer, charsetFrom(r.contentType, r.buffer)) };
}

function isPdf(buffer, contentType) {
  return /pdf/i.test(contentType || '') || buffer.subarray(0, 5).toString('latin1') === '%PDF-';
}

module.exports = { fetchRaw, fetchText, decode, charsetFrom, isPdf };
