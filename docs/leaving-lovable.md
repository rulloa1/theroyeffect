# Leaving Lovable

The code no longer uses Lovable. These steps move the live site. Do them in order,
and keep the Lovable project until the last one: it holds the current database.

> Do not press Publish in Lovable once this code is on `main`. Lovable does not have
> the new keys, so email, checkout and AI drafts would stop working there.

## 1. Database

1. In Lovable, export the database, including the login accounts (`auth.users`).
2. Create a Supabase project you own and apply `supabase/migrations`.
3. Import the data. Compare row counts, and test one existing client's login.
4. Copy `private.automation_config.cron_token` across, and schedule
   `private.trigger_gsc_index_watch()`: its schedule is not in any migration.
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
