-- Reem's web search: the money counters (functions/_lib/websearch.js reserveUnits). One row per counter key:
--   wsday|<Oman day>, wshour|<Oman day>|<hour>, wsmin|<minute>; n = provider calls reserved; exp = when the row may be deleted (ms epoch).
-- Safe to re-run. Until it is applied (or without the DB binding) the code counts per isolate with the same limits.
CREATE TABLE IF NOT EXISTS ws_counters (
  k   TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0,
  exp INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ws_counters_exp ON ws_counters (exp);
