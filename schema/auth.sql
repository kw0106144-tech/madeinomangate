-- Member accounts of Made in Oman Gate: e-mail code sign-in (no passwords), sessions, rate limits.
-- Additive and idempotent (CREATE ... IF NOT EXISTS only): safe to apply again on every deploy.
-- Used by functions/_lib/auth.js. Nothing here holds a code or a session id in clear: only keyed / SHA-256 hashes.

-- one row per mailbox (email = the lower-case address); plan = visitor | profile | basic | premium | partner | strategic,
-- in force until plan_until (ISO time, '' = no end). A paid invoice sets it through activatePlan() in functions/_lib/auth.js.
CREATE TABLE IF NOT EXISTS members (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL DEFAULT '',
  company    TEXT NOT NULL DEFAULT '',
  phone      TEXT NOT NULL DEFAULT '',
  plan       TEXT NOT NULL DEFAULT 'visitor',
  plan_until TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  last_login TEXT NOT NULL DEFAULT ''
);

-- one-time 6-digit sign-in codes: HMAC(AUTH_SECRET) of the code bound to the exact address, 10 minutes, 5 attempts
CREATE TABLE IF NOT EXISTS auth_codes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  email      TEXT NOT NULL,
  code_hash  TEXT NOT NULL,
  ip_hash    TEXT NOT NULL DEFAULT '',
  attempts   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at    TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS auth_codes_email ON auth_codes (email, used_at);

-- sessions: only SHA-256 of the session id inside the signed token; logout sets revoked_at
CREATE TABLE IF NOT EXISTS auth_sessions (
  sid_hash     TEXT PRIMARY KEY,
  member_id    TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  expires_at   TEXT NOT NULL,
  revoked_at   TEXT NOT NULL DEFAULT '',
  last_seen_at TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS auth_sessions_member ON auth_sessions (member_id);

-- fixed-window rate-limit counters (keys hold hashes, never an address or an IP)
CREATE TABLE IF NOT EXISTS auth_rl (
  k   TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0,
  exp TEXT NOT NULL
);
