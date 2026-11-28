-- Made in Oman Gate — D1 database mom-db (binding DB): registrations, requests, invoices and N-Genius payments.
-- Applied by .github/workflows/deploy-site.yml on every deploy (wrangler d1 execute mom-db --remote --file schema/<file>.sql),
-- so every statement is additive and idempotent: CREATE … IF NOT EXISTS / INSERT OR IGNORE only. Never DROP, DELETE, UPDATE or ALTER here;
-- a column added later goes in its own new file. Amounts are integers in hundredths of a rial (1/100 OMR; N-Genius receives baisa, 1/1000). No card data is ever stored.

-- small shared helpers (prefixed so another schema file cannot collide with them)
CREATE TABLE IF NOT EXISTS mqa_meta (          -- k = 'ip_salt': random salt for the network hashes when AUTH_SECRET is not set
  k  TEXT PRIMARY KEY,
  v  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS mqa_seq (           -- running numbers per kind and year: 'inq:2026', 'inv:2026'
  k  TEXT PRIMARY KEY,
  n  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mqa_rl (            -- rate-limit counters: k = <bucket>|<hashed network or key>|<window number>
  k    TEXT PRIMARY KEY,
  n    INTEGER NOT NULL,
  exp  TEXT NOT NULL                            -- ISO time after which the row is useless (cleaned up by the code)
);
CREATE INDEX IF NOT EXISTS mqa_rl_exp ON mqa_rl(exp);

-- every form sent to the platform: signup (registration), rfq, contact
CREATE TABLE IF NOT EXISTS inquiries (
  id            TEXT PRIMARY KEY,               -- random 16
  ref           TEXT NOT NULL UNIQUE,           -- MOM-<yyyy>-<000001>, shown to the sender
  kind          TEXT NOT NULL CHECK (kind IN ('signup', 'rfq', 'contact')),
  status        TEXT NOT NULL DEFAULT 'received',
  name          TEXT NOT NULL DEFAULT '',
  company       TEXT NOT NULL DEFAULT '',
  email         TEXT NOT NULL DEFAULT '',
  email_key     TEXT NOT NULL DEFAULT '',       -- lower case, for lookups and limits
  phone         TEXT NOT NULL DEFAULT '',
  governorate       TEXT NOT NULL DEFAULT '',       -- MCT DHO MUS BUR DAK BTN BTS SHS SHN DHA WUS
  plan          TEXT NOT NULL DEFAULT '',       -- signup: profile | basic | premium | partner | strategic
  subject       TEXT NOT NULL DEFAULT '',
  message       TEXT NOT NULL DEFAULT '',
  payload_json  TEXT NOT NULL DEFAULT '{}',     -- the validated form fields (no card data, no files)
  lang          TEXT NOT NULL DEFAULT 'ar',
  source        TEXT NOT NULL DEFAULT 'form',   -- form | reem
  page          TEXT NOT NULL DEFAULT '',
  ip_hash       TEXT NOT NULL DEFAULT '',       -- keyed hash of the sender's network (never the address itself)
  client_key    TEXT NOT NULL DEFAULT '',       -- the browser's one-time key: a repeated send returns the first answer
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS inquiries_kind ON inquiries(kind, created_at);
CREATE INDEX IF NOT EXISTS inquiries_email ON inquiries(email_key, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS inquiries_client_key ON inquiries(client_key) WHERE client_key != '';

-- subscription invoices (one per signup)
CREATE TABLE IF NOT EXISTS invoices (
  id            TEXT PRIMARY KEY,               -- random 16
  no            TEXT NOT NULL UNIQUE,           -- INV-<yyyy>-<000001>
  inquiry_ref   TEXT NOT NULL DEFAULT '',
  email         TEXT NOT NULL,
  company       TEXT NOT NULL DEFAULT '',
  plan          TEXT NOT NULL,
  plan_name_ar  TEXT NOT NULL DEFAULT '',         -- frozen at issue
  plan_name_en  TEXT NOT NULL DEFAULT '',
  period_days   INTEGER NOT NULL DEFAULT 365,
  net_minor     INTEGER NOT NULL,               -- 1/100 OMR
  vat_bp        INTEGER NOT NULL,               -- basis points: 500 = 5 %
  vat_minor     INTEGER NOT NULL,
  total_minor   INTEGER NOT NULL,
  currency      TEXT NOT NULL DEFAULT 'OMR',
  status        TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paid', 'void', 'refunded')),
  pay_token     TEXT NOT NULL UNIQUE,           -- 32-character secret of the payment link pay.html#inv=<token>
  issued_at     TEXT NOT NULL,
  paid_at       TEXT NOT NULL DEFAULT '',
  paid_via      TEXT NOT NULL DEFAULT '',       -- return | webhook | view (the server-side re-query that proved it)
  paid_mode     TEXT NOT NULL DEFAULT '',       -- sandbox | live (a sandbox payment moves no money)
  provider      TEXT NOT NULL DEFAULT '',
  provider_ref  TEXT NOT NULL DEFAULT '',       -- N-Genius order reference
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS invoices_inquiry ON invoices(inquiry_ref) WHERE inquiry_ref != '';
CREATE INDEX IF NOT EXISTS invoices_status ON invoices(status, issued_at);

-- one row per payment attempt (checkout)
CREATE TABLE IF NOT EXISTS payments (
  id            TEXT PRIMARY KEY,               -- random 16
  invoice_id    TEXT NOT NULL,
  provider      TEXT NOT NULL CHECK (provider IN ('ngenius')),
  mode          TEXT NOT NULL CHECK (mode IN ('sandbox', 'live')),
  provider_ref  TEXT NOT NULL DEFAULT '',       -- N-Genius order reference
  provider_txn  TEXT NOT NULL DEFAULT '',       -- N-Genius payment id
  amount_minor  INTEGER NOT NULL,
  currency      TEXT NOT NULL DEFAULT 'OMR',
  status        TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'redirected', 'pending', 'paid', 'failed', 'cancelled')),
  raw_status    TEXT NOT NULL DEFAULT '',
  error         TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS payments_invoice ON payments(invoice_id, created_at);
CREATE INDEX IF NOT EXISTS payments_ref ON payments(provider, provider_ref);

-- verified provider results: the first one of each (order, state) wins, a repeat is a no-op
CREATE TABLE IF NOT EXISTS pay_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  provider    TEXT NOT NULL,
  event_key   TEXT NOT NULL,                    -- ngenius:<order ref>:<state>
  kind        TEXT NOT NULL,                    -- return | webhook | view
  invoice_id  TEXT NOT NULL DEFAULT '',
  payment_id  TEXT NOT NULL DEFAULT '',
  result      TEXT NOT NULL DEFAULT '',         -- processing | paid | failed | pending | duplicate | rejected:<why> | error:<code>
  created_at  TEXT NOT NULL,
  UNIQUE (provider, event_key)
);
CREATE INDEX IF NOT EXISTS pay_events_invoice ON pay_events(invoice_id, created_at);
