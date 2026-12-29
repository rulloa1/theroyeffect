# Memory Index

The hub index for this workspace. **One fact per file**, typed filename prefixes
(`project_`, `reference_`, `user_`, `feedback_`), one pointer line each.

Sessions read this file first. `node rubric-second-brain/brain.js recall "question"`
scores these lines, opens only the winner, and serves the matching section —
no model call, no token cost.

To add a fact:

```
node rubric-second-brain/brain.js store "the fact" --type reference --name some-slug
```

That writes the file and the pointer line in one step. Hand-write only when a
fact needs rich structure (a table, a Why, several links).

## Project

- [Brand Rules](project_brand_rules.md) — 2026-12-29 Brand rules: copy says I not we, no prices on the site, and every page uses charcoal, red and warm white (black and gold is retired).
- [Lovable Exit](project_lovable_exit.md) — 2026-12-29 The move off Lovable is done in code but not live; the domain, scheduled jobs and final disconnect were still pending on 2026-12-29.
- [Brain Runs Commonjs](project_brain_runs_commonjs.md) — 2026-09-15 The brain engine is vendored at rubric-second-brain/ and runs CommonJS via its own package.json, because th...
- [Scheduled Jobs](project_scheduled_jobs.md) — 2026-12-29 Five pg_cron jobs exist in the new Supabase database, all switched off as of 2026-12-29 until go-live.
- [Ci Gates](project_ci_gates.md) — 2026-09-15 CI lint reports but does not block; typecheck and tests are the hard gates.
- [Refinery Motion System](project_refinery_motion_system.md) — 2026-09-20 Refinery homepage motion uses choreographed transform/opacity entrances, magnetic CTAs, gold focus rings, a...

## Reference

- [Supabase Database](reference_supabase_database.md) — 2026-12-29 The database is the Supabase project iirzvazuflnlkinxxrce, owned by Rory; it replaced the Lovable-managed one in the code on 2026-12-29.
- [Deploy Targets](reference_deploy_targets.md) — 2026-12-29 The code deploys to Cloudflare Workers only; Lovable hosting is being retired but still served the live domain on 2026-12-29.
- [Ghl Lead Sync](reference_ghl_lead_sync.md) — 2026-09-15 Inbound leads sync to GoHighLevel through a workflow webhook; unset secret skips the sync silently.
- [Lovable Git Rule](reference_lovable_git_rule.md) — 2026-12-29 Never rewrite published git history; the rule in AGENTS.md stays binding until the repo is disconnected from Lovable.
- [Site Mcp Server](reference_site_mcp_server.md) — 2026-09-15 The site hosts its own MCP server at /mcp, OAuth-protected through Supabase auth.
- [Ai Provider Order](reference_ai_provider_order.md) — 2026-09-15 Drafting tries Groq, Cloudflare, Gemini, then OpenRouter, using whichever have keys configured.
- [Email Sender Domains](reference_email_sender_domains.md) — 2026-09-15 Transactional email sends through Resend from noreply@theroyeffect.com.
- [Branch Cleanup](reference_branch_cleanup.md) — 2026-09-20 Merged branches cannot be deleted from a Claude Code remote session: the egress proxy answers git ref delet...
- [Env Files Tracked](reference_env_files_tracked.md) — 2026-12-29 Only .env and .env.production (plus the .env.example template) are tracked in git, on purpose; they hold no server secrets.

## User

_Preferences and working style — nothing filed yet._

## New / Unsorted (filed by brain store — sort into a section when touched)
- [Business Phone](reference_business_phone.md) — 2026-12-29 Rory's business phone number is (832) 305-6583. It replaced (281) 323-0450 on 2026-12-29.
- [No Prices On Site](feedback_no_prices_on_site.md) — 2026-12-29 The website never lists prices. Every business, person and story is different, so the price is too: /pricin...
