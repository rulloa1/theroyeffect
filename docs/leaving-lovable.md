# Leaving Lovable

The code no longer uses Lovable. These steps move the live site. Do them in order,
and keep the Lovable project until the last one: it holds the current database.

> Do not press Publish in Lovable once this code is on `main`. Lovable does not have
> the new keys, so email, checkout and AI drafts would stop working there.

## 1. Database

Checked read-only on December 24, 2026: PostgreSQL 17, 15 MB, 26 public tables, 3 login
accounts (1 with a password, 2 with Google), and 1 private storage bucket (`brief-pdfs`)
holding 2 files.

1. Create a Supabase project you own.
2. Restore a full dump of the current database into it: the `public` and `private` schemas,
   `auth.users` and `auth.identities`, and the `on_auth_user_created` trigger on `auth.users`.
   Do **not** rebuild it from `supabase/migrations`. The live database and that folder have
   drifted apart: for example, `project_approvals` and the `daily-leads-search` job are not in it.
3. Turn on the `pg_cron` and `pg_net` extensions and recreate the four scheduled jobs:
   `daily-leads-search` (`0 13 * * *`), `followup-autopilot-hourly` (`17 * * * *`),
   `prospect-crm-sync-hourly` (`47 * * * *`) and `gsc-index-watch-48h` (`23 6 */2 * *`).
   Keep them off until the switch, or both databases will send follow-ups.
4. Copy the `brief-pdfs` files, then apply the migrations the live database never got:
   `20260909073000` (no double-booked calls), `20260909074000` (form rate limiting),
   `20260917200000` (delivery emails; also creates a daily job) and `20261225050000` (job
   addresses). Compare row counts, and test one existing client's login.
5. Under Authentication → URL Configuration, set the site URL to
   `https://theroyeffect.com` and allow `/portal/login`, `/portal`, `/auth` and `/account`
   on that domain and on the test address.
6. Turn on Google sign-in with your own Google OAuth client.
7. For the MCP server at `/mcp`, enable the Supabase OAuth server and asymmetric signing keys.
8. Put the new project's URL, id and publishable key in `.env`, and its id in
   `supabase/config.toml`.

## 2. Cloudflare Worker secrets

Set each with `wrangler secret put <NAME> --env staging`, then again for `production`.
Use secrets rather than plain variables, because a deploy removes plain ones.

| Secret                                                                                             | Notes                                                                                                          |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`                            | From the new project. Required                                                                                 |
| `RESEND_API_KEY`                                                                                   | Verify `theroyeffect.com` in Resend first                                                                      |
| `STRIPE_LIVE_API_KEY`                                                                              | A real Stripe `sk_live_` or `rk_live_` key. The old value was a Lovable connection key. Leave unset on staging |
| `STRIPE_SANDBOX_API_KEY`                                                                           | `sk_test_` or `rk_test_`                                                                                       |
| `PAYMENTS_LIVE_WEBHOOK_SECRET`, `PAYMENTS_SANDBOX_WEBHOOK_SECRET`                                  | From a Stripe webhook to `/api/public/payments/webhook`                                                        |
| `VAPI_SERVER_SECRET`, `VAPI_OUTBOUND_ASSISTANT_ID`, `VAPI_OUTBOUND_NUMBER`, `VAPI_PHONE_NUMBER_ID` | Copy the current values                                                                                        |
| `GHL_INBOUND_WEBHOOK_URL`, `LEADCONNECTOR_WEBHOOK_TOKEN`                                           | Copy the current values                                                                                        |
| `SLACK_BOT_TOKEN`                                                                                  | Optional. Replaces `SLACK_API_KEY`; needs `chat:write`                                                         |
| `GROQ_API_KEY`, `GOOGLE_API_KEY` or `OPENROUTER_API_KEY`                                           | At least one, for AI-drafted follow-ups                                                                        |
| `GOOGLE_SERVICE_ACCOUNT_JSON`                                                                      | Optional, for the Search Console watch. Add its email as a user on the property                                |

GitHub Actions also needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## 3. Test, then switch

1. Run the Deploy workflow for `staging` and test sign-in, the forms, checkout, email and voice.
2. Export the database again to pick up new leads, then deploy `production`.
3. Attach `theroyeffect.com` to the `theroyeffect-production` Worker.
4. Watch it for a few days. Then disconnect the repository from Lovable, remove the Lovable
   notice from `AGENTS.md` and the `.lovable` folder, and close the project.
