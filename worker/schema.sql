-- Esquema do contador de visualizações (Cloudflare D1 = SQLite).
-- Aplicar: npx wrangler d1 execute <NOME_DO_BANCO> --remote --file=worker/schema.sql

CREATE TABLE IF NOT EXISTS views (
  slug  TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0
);

-- Dedupe: guarda apenas um HASH (visitante + artigo + dia). Nunca o IP nem o user-agent.
CREATE TABLE IF NOT EXISTS seen (
  key TEXT PRIMARY KEY,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS seen_day ON seen (day);

-- Limite de requisições por minuto (chave = hash do IP + minuto).
CREATE TABLE IF NOT EXISTS rate (
  key    TEXT PRIMARY KEY,
  bucket INTEGER NOT NULL,
  n      INTEGER NOT NULL
);
