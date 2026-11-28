-- Made in Oman Gate — bank-transfer payments (owner decision 2026-11-26: no online card payment; bank transfer only).
-- The customer uploads the transfer receipt on pay.html (POST /api/pay/proof); the owner confirms the money arrived from the review
-- link in his e-mail (pay-admin.html → POST /api/pay/activate | /api/pay/reject). Logic: functions/_lib/pay-bank.js.
-- Additive and idempotent (CREATE ... IF NOT EXISTS only): applied again on every deploy. The invoice's own status stays
-- open → paid (invoices.status CHECK); "proof_submitted" is an open invoice with a pending receipt here.

-- transfer receipts: the file itself (image or PDF, at most 1.6 MiB, checked by its magic bytes), at most 3 pending per invoice
CREATE TABLE IF NOT EXISTS pay_proofs (
  id           TEXT PRIMARY KEY,                -- random 16
  invoice_id   TEXT NOT NULL,
  mime         TEXT NOT NULL,                   -- image/jpeg | image/png | image/webp | application/pdf (sniffed, not trusted)
  size         INTEGER NOT NULL,                -- bytes
  sha256       TEXT NOT NULL,                   -- hex of the file
  name         TEXT NOT NULL DEFAULT '',        -- the customer's file name (display only)
  data         BLOB NOT NULL,
  note         TEXT NOT NULL DEFAULT '',        -- the customer's optional note
  status       TEXT NOT NULL DEFAULT 'pending', -- pending | accepted | rejected
  reason       TEXT NOT NULL DEFAULT '',        -- the owner's reason when rejected
  mail         TEXT NOT NULL DEFAULT '',        -- the team e-mail: sent:<provider id> | error:<why>
  ip_hash      TEXT NOT NULL DEFAULT '',        -- keyed hash of the sender's network (never the address)
  created_at   TEXT NOT NULL,
  reviewed_at  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS pay_proofs_invoice ON pay_proofs(invoice_id, created_at);

-- every action on a bank-transfer invoice: proof | activate | reject | mail_activated | mail_rejected | checkout_refused
CREATE TABLE IF NOT EXISTS pay_audit (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id  TEXT NOT NULL DEFAULT '',
  action      TEXT NOT NULL,
  actor       TEXT NOT NULL DEFAULT '',         -- customer | owner | system
  detail      TEXT NOT NULL DEFAULT '',
  ip_hash     TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS pay_audit_invoice ON pay_audit(invoice_id, created_at);
