-- «شراكات صناعية» — industrial partnerships between member factories (owner 2026-12-31: the same board as Made in Egypt Gate on every
-- «Made in» platform; functions/_lib/partners.js). A member posts that he looks for a partner (an alliance to bid for a tender, idle or
-- needed production capacity, an export agent, an expansion partner); the team reviews every post from /admin before it goes live; other
-- members ask to join with a short message (never contact details); once the poster accepts, the team introduces the two sides.
-- partner_settings holds the owner's switch (k = 'on', v = '1' / '0'; a missing row = OFF): toggled from /admin «شراكات صناعية», audited.
-- Additive and idempotent only (CREATE … IF NOT EXISTS), applied by the deploy workflow on every deploy. Until it is applied every
-- endpoint answers 503 partners_off and the pages show nothing of the board.
CREATE TABLE IF NOT EXISTS partner_posts (
  id          TEXT PRIMARY KEY,                       -- pp-<10 hex>
  member_id   TEXT NOT NULL,                          -- members.id of the poster (never shown on the board)
  kind        TEXT NOT NULL,                          -- tender_alliance | capacity_offer | capacity_need | export_agent | expansion
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  needs       TEXT NOT NULL DEFAULT '',
  offers      TEXT NOT NULL DEFAULT '',
  sector      TEXT NOT NULL DEFAULT '',               -- functions/_lib/inquiries.js CATEGORIES (the registration form's sectors)
  region      TEXT NOT NULL DEFAULT '',               -- functions/_lib/inquiries.js EMIRATES (the governorate codes MCT, DHO …)
  tender_ref  TEXT NOT NULL DEFAULT '',               -- a tender / RFQ / project page of this site (/opportunity#<id>, /project#<id>), optional
  closing     TEXT NOT NULL DEFAULT '',               -- YYYY-MM-DD (Oman), optional
  status      TEXT NOT NULL DEFAULT 'pending',        -- pending | live | rejected | closed | deleted
  review_note TEXT NOT NULL DEFAULT '',               -- the reason of a rejection (the member sees it)
  reviewed_by TEXT NOT NULL DEFAULT '',
  reviewed_at TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL                           -- the end of the closing day in Oman, else 60 days after the post
);
CREATE INDEX IF NOT EXISTS partner_posts_status ON partner_posts(status, created_at);
CREATE INDEX IF NOT EXISTS partner_posts_member ON partner_posts(member_id, created_at);
CREATE TABLE IF NOT EXISTS partner_requests (
  id          TEXT PRIMARY KEY,                       -- pr-<10 hex>
  post_id     TEXT NOT NULL,                          -- partner_posts.id
  from_member TEXT NOT NULL,                          -- members.id of the requester
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'sent',           -- sent | accepted | declined | withdrawn
  created_at  TEXT NOT NULL,
  decided_at  TEXT NOT NULL DEFAULT '',
  UNIQUE (post_id, from_member)
);
CREATE INDEX IF NOT EXISTS partner_requests_post ON partner_requests(post_id, created_at);
CREATE INDEX IF NOT EXISTS partner_requests_from ON partner_requests(from_member, created_at);
CREATE TABLE IF NOT EXISTS partner_settings (
  k          TEXT PRIMARY KEY,                        -- 'on'
  v          TEXT NOT NULL DEFAULT '',                -- '1' = the board is open, '0' (or no row) = closed
  updated_at TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT ''                 -- the admin mailbox that set it
);
