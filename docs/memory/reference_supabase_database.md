---
name: supabase-database
description: The database is the Supabase project iirzvazuflnlkinxxrce, owned by Rory; it replaced the Lovable-managed one in the code on 2026-12-29.
metadata:
  type: reference
---

The site's database is Supabase project **`iirzvazuflnlkinxxrce`**, owned by Rory. PR #25 switched `.env` and `supabase/config.toml` to it on 2026-12-29.

- It holds a copy of every table, the 3 logins and the prospect leads, per PR #25. Leads that reached the old database after that copy need a second export before go-live.
- **Do not rebuild it from `supabase/migrations`.** That folder had drifted from the live database: `project_approvals` and the `daily-leads-search` job are not in it.
- The older Lovable build on the live domain does not use this database merely because `main` does. Confirm which build is live before looking for a new lead here.

*Source: PR #25, supabase/config.toml, docs/leaving-lovable.md*
