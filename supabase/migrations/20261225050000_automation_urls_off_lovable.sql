-- The scheduled jobs called the Lovable preview address. Point them at the
-- site's own domain so they keep working on any host.
ALTER TABLE private.automation_config
  ALTER COLUMN endpoint_url SET DEFAULT 'https://theroyeffect.com/api/public/automation/followups',
  ALTER COLUMN prospect_sync_url SET DEFAULT 'https://theroyeffect.com/api/public/automation/prospect-sync',
  ALTER COLUMN delivery_url SET DEFAULT 'https://theroyeffect.com/api/public/automation/delivery';

UPDATE private.automation_config
SET
  endpoint_url = regexp_replace(endpoint_url, '^https://[^/]+\.lovable\.app', 'https://theroyeffect.com'),
  prospect_sync_url = regexp_replace(prospect_sync_url, '^https://[^/]+\.lovable\.app', 'https://theroyeffect.com'),
  delivery_url = regexp_replace(delivery_url, '^https://[^/]+\.lovable\.app', 'https://theroyeffect.com'),
  gsc_index_watch_url = regexp_replace(gsc_index_watch_url, '^https://[^/]+\.lovable\.app', 'https://theroyeffect.com');
