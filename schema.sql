-- One AI-written impression per name and language, generated once and reused.
CREATE TABLE IF NOT EXISTS impressions (
  name TEXT NOT NULL,
  lang TEXT NOT NULL,
  text TEXT NOT NULL,
  model TEXT NOT NULL,
  ms INTEGER NOT NULL,
  tokens_in INTEGER,
  tokens_out INTEGER,
  created_at TEXT NOT NULL,
  PRIMARY KEY (name, lang)
);

-- Anonymous usage events. No IP address, no cookie, no account.
-- visitor is a random id kept in the browser's localStorage.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  visitor TEXT NOT NULL,
  type TEXT NOT NULL,
  name TEXT,
  lang TEXT,
  src TEXT,
  country TEXT
);
CREATE INDEX IF NOT EXISTS events_ts ON events (ts);
CREATE INDEX IF NOT EXISTS events_type ON events (type, ts);
