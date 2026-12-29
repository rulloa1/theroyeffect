---
name: deploy-targets
description: The code deploys to Cloudflare Workers only; Lovable hosting is being retired but still served the live domain on 2026-12-29.
metadata:
  type: reference
---

The code targets **Cloudflare Workers** only. `wrangler.toml` defines `theroyeffect-staging` and `theroyeffect-production`.

- **Deploys are manual.** `.github/workflows/deploy.yml` runs on `workflow_dispatch` only (choose `staging` or `production`). Pushing to `main` does not deploy the Worker.
- **The live domain has not switched.** Checked 2026-12-29: `https://theroyeffect.com` still served the older Lovable build, not the homepage on `main`.
- **Do not press Publish in Lovable.** It does not have the new keys, so email, checkout and AI drafts would stop working there.

**Why:** merged to `main` does not mean live. Check the domain itself before saying a change has shipped.

See [Lovable Exit](project_lovable_exit.md) for what is left.

*Source: wrangler.toml, .github/workflows/deploy.yml, docs/leaving-lovable.md*
