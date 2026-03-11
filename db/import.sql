\set ON_ERROR_STOP on

BEGIN;
TRUNCATE raw_stats, accounts, campaigns RESTART IDENTITY CASCADE;

COPY raw_stats (
  id,
  stat_date,
  external_object_id,
  external_object_name,
  external_object_type,
  account_id,
  cost,
  impressions,
  clicks,
  conversions,
  source,
  group_name,
  group_value,
  created_date,
  updated_date,
  group_name_n,
  group_value_n,
  parent_object_type,
  parent_object_id,
  meta_value
)
FROM '/data/Test_DB - Sheet1.csv'
WITH (FORMAT csv, HEADER true, NULL 'NULL');

INSERT INTO accounts (account_id, account_external_id, account_name)
SELECT DISTINCT ON (account_id)
  account_id,
  external_object_id AS account_external_id,
  external_object_name AS account_name
FROM raw_stats
WHERE external_object_type = 'account'
ORDER BY account_id, updated_date DESC NULLS LAST
ON CONFLICT (account_id)
DO UPDATE SET
  account_external_id = EXCLUDED.account_external_id,
  account_name = EXCLUDED.account_name;

INSERT INTO campaigns (campaign_id, campaign_name, account_id)
SELECT DISTINCT ON (external_object_id)
  external_object_id AS campaign_id,
  external_object_name AS campaign_name,
  account_id
FROM raw_stats
WHERE external_object_type = 'campaign'
ORDER BY external_object_id, updated_date DESC NULLS LAST
ON CONFLICT (campaign_id)
DO UPDATE SET
  campaign_name = EXCLUDED.campaign_name,
  account_id = EXCLUDED.account_id;

COMMIT;
