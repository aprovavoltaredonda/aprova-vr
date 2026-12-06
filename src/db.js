'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const config = require('./config');

let db;

function open(file) {
  if (db) return db;
  const target = file || path.join(config.dataDir, 'aprova.db');
  if (target !== ':memory:') fs.mkdirSync(path.dirname(target), { recursive: true });
  db = new DatabaseSync(target);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  migrate();
  return db;
}

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS fontes (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,              -- rss | pagina | fevre | pci
      url TEXT NOT NULL,
      ativo INTEGER NOT NULL DEFAULT 1,
      opcoes TEXT NOT NULL DEFAULT '{}',
      ultima_execucao TEXT,
      ultimo_status TEXT,
      ultimo_erro TEXT,
      itens_ultima INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fonte_id TEXT,
      url TEXT NOT NULL UNIQUE,
      titulo TEXT NOT NULL,
      resumo TEXT,
      contexto TEXT,                   -- título do concurso/página onde o link apareceu
      data_pub TEXT,
      concurso_id TEXT NOT NULL DEFAULT 'outros',
      tipo TEXT NOT NULL DEFAULT 'noticia', -- noticia | edital | documento | prova | concurso
      relevancia INTEGER NOT NULL DEFAULT 0,
      lido INTEGER NOT NULL DEFAULT 0,
      notificado INTEGER NOT NULL DEFAULT 0,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS itens_concurso ON itens(concurso_id, criado_em);

    CREATE TABLE IF NOT EXISTS editais (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER REFERENCES itens(id) ON DELETE SET NULL,
      url TEXT NOT NULL UNIQUE,
      titulo TEXT NOT NULL,
      concurso_id TEXT NOT NULL DEFAULT 'outros',
      paginas INTEGER,
      texto TEXT,
      resumo_regras TEXT,              -- JSON
      resumo_ia TEXT,                  -- markdown
      resumo_ia_modelo TEXT,
      status TEXT NOT NULL DEFAULT 'pendente', -- pendente | pronto | erro
      erro TEXT,
      criado_em TEXT NOT NULL DEFAULT (datetime('now')),
      atualizado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS execucoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inicio TEXT NOT NULL DEFAULT (datetime('now')),
      fim TEXT,
      novos INTEGER DEFAULT 0,
      erros INTEGER DEFAULT 0,
      log TEXT
    );

    CREATE TABLE IF NOT EXISTS questoes (
      id TEXT PRIMARY KEY,
      materia TEXT NOT NULL,
      nivel INTEGER NOT NULL DEFAULT 1,
      topico TEXT,
      enunciado TEXT NOT NULL,
      alternativas TEXT NOT NULL,      -- JSON array
      correta INTEGER NOT NULL,
      comentario TEXT,
      fonte TEXT,
      origem TEXT NOT NULL DEFAULT 'base', -- base | ia | importada
      ativo INTEGER NOT NULL DEFAULT 1,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS questoes_materia ON questoes(materia, nivel);

    CREATE TABLE IF NOT EXISTS sessoes (
      id TEXT PRIMARY KEY,
      perfil TEXT NOT NULL,
      tipo TEXT NOT NULL,              -- treino | simulado
      alvo TEXT,                       -- matéria ou concurso
      questoes TEXT NOT NULL,          -- JSON array de ids
      criado_em TEXT NOT NULL DEFAULT (datetime('now')),
      finalizado_em TEXT,
      acertos INTEGER,
      duracao_seg INTEGER
    );

    CREATE TABLE IF NOT EXISTS respostas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      perfil TEXT NOT NULL,
      sessao_id TEXT,
      questao_id TEXT NOT NULL,
      escolhida INTEGER NOT NULL,
      acertou INTEGER NOT NULL,
      criado_em TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS respostas_perfil ON respostas(perfil, questao_id);
    CREATE UNIQUE INDEX IF NOT EXISTS respostas_sessao_questao ON respostas(sessao_id, questao_id) WHERE sessao_id IS NOT NULL;

    DROP TABLE IF EXISTS aulas_lidas;
    CREATE TABLE IF NOT EXISTS secoes_lidas (
      perfil TEXT NOT NULL,
      materia TEXT NOT NULL,
      secao TEXT NOT NULL,
      lida_em TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (perfil, materia, secao)
    );

    CREATE TABLE IF NOT EXISTS config (
      chave TEXT PRIMARY KEY,
      valor TEXT
    );
  `);
  // Colunas acrescentadas depois da primeira versão.
  const colunas = db.prepare('PRAGMA table_info(itens)').all().map((c) => c.name);
  if (!colunas.includes('assunto')) db.exec('ALTER TABLE itens ADD COLUMN assunto TEXT'); // edital | previsao | prova
}

function get() {
  if (!db) open();
  return db;
}

function tx(fn) {
  const d = get();
  d.exec('BEGIN');
  try {
    const r = fn(d);
    d.exec('COMMIT');
    return r;
  } catch (e) {
    d.exec('ROLLBACK');
    throw e;
  }
}

function getConfig(chave, padrao = null) {
  const row = get().prepare('SELECT valor FROM config WHERE chave = ?').get(chave);
  return row ? row.valor : padrao;
}

function setConfig(chave, valor) {
  get().prepare('INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor')
    .run(chave, valor == null ? null : String(valor));
}

function close() {
  if (db) db.close();
  db = undefined;
}

module.exports = { open, get, tx, getConfig, setConfig, close };
