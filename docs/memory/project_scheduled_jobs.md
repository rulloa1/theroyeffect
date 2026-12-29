---
name: scheduled-jobs
description: Five pg_cron jobs exist in the new Supabase database, all switched off as of 2026-12-29 until go-live.
metadata:
  type: project
---

Scheduled work runs as **pg_cron inside Supabase**, not as GitHub Actions and not on a VPS. Times are UTC.

| Job | Schedule | Endpoint |
|---|---|---|
| `daily-leads-search` | `0 13 * * *` | `/api/public/automation/daily-leads` |
| `delivery-automation-daily` | `0 14 * * *` | `/api/public/automation/delivery` |
| `followup-autopilot-hourly` | `17 * * * *` | `/api/public/automation/followups` |
| `gsc-index-watch-48h` | `23 6 */2 * *` | `/api/public/automation/gsc-index-watch` |
| `prospect-crm-sync-hourly` | `47 * * * *` | `/api/public/automation/prospect-sync` |

**All five were inactive in the new database on 2026-12-29.** That is deliberate: if both databases ran them, both would send follow-ups. Turn them on in the new database only once the old one's are off. The old database's jobs were not checked.

`daily-leads-search` and `gsc-index-watch-48h` have no `cron.schedule` call in `supabase/migrations`, so rebuilding from that folder would miss them.

The follow-up handler is bounded, single-flight, idempotent and self-pausing on billing blocks, and also sweeps pending onboarding as a safety net for purchases the Stripe webhook could not finish.

*Source: cron.job in the new database, supabase/migrations, docs/leaving-lovable.md*
