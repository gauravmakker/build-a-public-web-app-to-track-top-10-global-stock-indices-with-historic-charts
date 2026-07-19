PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS indices (
  id TEXT PRIMARY KEY,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  market TEXT NOT NULL,
  currency TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_prices (
  index_id TEXT NOT NULL,
  date TEXT NOT NULL,
  open REAL NOT NULL,
  high REAL NOT NULL,
  low REAL NOT NULL,
  close REAL NOT NULL,
  volume INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (index_id, date),
  FOREIGN KEY (index_id) REFERENCES indices(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS refresh_state (
  index_id TEXT PRIMARY KEY,
  refreshed_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ok',
  message TEXT,
  FOREIGN KEY (index_id) REFERENCES indices(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_daily_prices_index_date ON daily_prices(index_id, date DESC);
