CREATE TABLE IF NOT EXISTS raw_stats (
  id BIGINT PRIMARY KEY,
  stat_date DATE NOT NULL,
  external_object_id TEXT NOT NULL,
  external_object_name TEXT,
  external_object_type TEXT NOT NULL,
  account_id BIGINT NOT NULL,
  cost NUMERIC(14,4),
  impressions BIGINT,
  clicks BIGINT,
  conversions NUMERIC(14,4),
  source TEXT,
  group_name TEXT,
  group_value TEXT,
  created_date TIMESTAMP,
  updated_date TIMESTAMP,
  group_name_n TEXT,
  group_value_n TEXT,
  parent_object_type TEXT,
  parent_object_id TEXT,
  meta_value TEXT
);

CREATE TABLE IF NOT EXISTS accounts (
  account_id BIGINT PRIMARY KEY,
  account_external_id TEXT,
  account_name TEXT
);

CREATE TABLE IF NOT EXISTS campaigns (
  campaign_id TEXT PRIMARY KEY,
  campaign_name TEXT,
  account_id BIGINT REFERENCES accounts(account_id)
);

CREATE TABLE IF NOT EXISTS issues (
  id BIGSERIAL PRIMARY KEY,
  account_id BIGINT NOT NULL,
  campaign_id TEXT,
  campaign_name TEXT NOT NULL,
  trigger TEXT NOT NULL,
  last_7_value NUMERIC(14,4),
  prev_7_value NUMERIC(14,4),
  detected_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account_checks (
  id BIGSERIAL PRIMARY KEY,
  account_id BIGINT NOT NULL,
  last_7_conversions NUMERIC(14,4),
  status TEXT NOT NULL CHECK (status IN ('passed','failed')),
  checked_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account_logs (
  id BIGSERIAL PRIMARY KEY,
  account_id BIGINT NOT NULL,
  type TEXT NOT NULL,
  checked_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_raw_stats_type_date ON raw_stats (external_object_type, stat_date);
CREATE INDEX IF NOT EXISTS idx_raw_stats_account ON raw_stats (account_id);
CREATE INDEX IF NOT EXISTS idx_issues_detected_at ON issues (detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_account_checks_account_time ON account_checks (account_id, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_account_logs_account_time ON account_logs (account_id, checked_at DESC);
