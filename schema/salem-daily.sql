-- «تقرير سالم اليومي» (functions/_lib/salem-daily.js). Additive and idempotent only, applied on every deploy.

-- one row per member and Oman day: claimed BEFORE the e-mail goes out, so a member never gets two reports on one day
CREATE TABLE IF NOT EXISTS salem_daily (
  member_id   TEXT NOT NULL,
  day         TEXT NOT NULL,                   -- YYYY-MM-DD, Oman time
  status      TEXT NOT NULL DEFAULT '',        -- claimed | sent | nothing_new | no_products | failed
  items       INTEGER NOT NULL DEFAULT 0,
  mail_id     TEXT NOT NULL DEFAULT '',        -- the provider's id when sent
  created_at  TEXT NOT NULL,
  PRIMARY KEY (member_id, day)
);

-- the opportunities already sent to a member: never twice
CREATE TABLE IF NOT EXISTS salem_daily_items (
  member_id   TEXT NOT NULL,
  item_key    TEXT NOT NULL,                   -- section:id
  sent_at     TEXT NOT NULL,
  PRIMARY KEY (member_id, item_key)
);

-- the member's own «إيقاف» from the link in every report
CREATE TABLE IF NOT EXISTS salem_daily_prefs (
  member_id   TEXT PRIMARY KEY,
  stopped     INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL
);
