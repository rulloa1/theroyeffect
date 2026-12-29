---
name: lovable-exit
description: The move off Lovable is done in code but not live; the domain, scheduled jobs and final disconnect were still pending on 2026-12-29.
metadata:
  type: project
---

Decided December 2026: stop using Lovable entirely. The full steps are in `docs/leaving-lovable.md`.

**Done**
- Lovable removed from the code (PR #20).
- `main` points at the new Supabase database (PR #25).

**Not done, as of 2026-12-29**
- `theroyeffect.com` still served the older Lovable build.
- The scheduled jobs in the new database were all off.
- The repository was still described as connected to Lovable in `AGENTS.md`.

**Unconfirmed:** whether the Worker secrets are set, and whether staging has been tested.

Keep the Lovable project until the last step: it holds the old database. Update this note when the domain moves.

*Source: docs/leaving-lovable.md, PRs #20 and #25, live checks on 2026-12-29*
