---
name: env-files-tracked
description: Only .env and .env.production (plus the .env.example template) are tracked in git, on purpose; they hold no server secrets.
metadata:
  type: reference
---

`.env` and `.env.production` are tracked in git **on purpose**, plus the `.env.example` template. `.env.development` and `.env.staging` were deleted in September 2026 and not restored.

**Why:** Vite inlines `VITE_*` values at build time, and `deploy.yml` does not supply the Supabase, Vapi or payments ones. When the files were removed, the site built and deployed but portal sign-in broke. `src/lib/build/require-client-env.ts` now fails the build if the Supabase client variables are missing.

Never put a server secret in these files: the repository is public. Server secrets are Cloudflare Worker secrets.

*Source: docs/env-handling.md, docs/leaving-lovable.md*
