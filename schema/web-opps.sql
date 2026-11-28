-- «فرص من الإنترنت» (owner decision 2026-11-28): opportunities Reem / Salem found outside the platform and published on it automatically
-- (functions/_lib/webopps.js: an official source page, a future closing date for tenders / RFQs, no personal contact, no duplicate).
-- Members only like every opportunity: the public list gives the teaser (title, sector, place, closing date); the link, the issuing site
-- and the summary go to members (/api/opps) and to Salem. hidden = 1 takes a row off the platform without deleting it.
-- Additive and safe to re-run. Until it is applied the code publishes nothing and reads nothing (fail soft).
CREATE TABLE IF NOT EXISTS web_opps (
  id          TEXT PRIMARY KEY,
  kind        TEXT NOT NULL,
  tkey        TEXT NOT NULL,
  title       TEXT NOT NULL,
  place       TEXT NOT NULL DEFAULT '',
  market      TEXT NOT NULL DEFAULT '',
  sector      TEXT NOT NULL DEFAULT '',
  deadline    TEXT NOT NULL DEFAULT '',
  published   TEXT NOT NULL DEFAULT '',
  url         TEXT NOT NULL,
  host        TEXT NOT NULL,
  about       TEXT NOT NULL DEFAULT '',
  found_by    TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  created_day TEXT NOT NULL,
  hidden      INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS web_opps_kind_tkey ON web_opps (kind, tkey);
CREATE INDEX IF NOT EXISTS web_opps_day ON web_opps (created_day);
CREATE INDEX IF NOT EXISTS web_opps_kind_deadline ON web_opps (kind, deadline);
