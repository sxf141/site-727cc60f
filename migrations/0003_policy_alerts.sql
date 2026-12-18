-- ChinaTips P2: restrained policy-change alert subscriptions.
-- Stores only email, passport_country, and optional travel_month (YYYY-MM).
-- Never used for newsletters; one-off notification if a passport's rule changes.

CREATE TABLE IF NOT EXISTS shipsite_policy_alerts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  passport_country TEXT NOT NULL,
  travel_month TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS shipsite_policy_alerts_country_idx
  ON shipsite_policy_alerts (passport_country, created_at);
