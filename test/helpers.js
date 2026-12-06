'use strict';
// Cada arquivo de teste usa um banco próprio numa pasta temporária.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.NODE_ENV = 'test';
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'aprova-vr-teste-'));
process.env.CRAWL_ENABLED = 'false';
process.env.LLM_PROVIDER = 'none';
process.env.ADMIN_TOKEN = 'token-de-teste';

module.exports = { dataDir: process.env.DATA_DIR };
