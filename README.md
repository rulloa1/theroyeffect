# The Roy Effect

Marketing site and client portal for [theroyeffect.com](https://theroyeffect.com). Built with
TanStack Start and Supabase, and deployed to Cloudflare Workers. See
[docs/leaving-lovable.md](docs/leaving-lovable.md) for the move off Lovable.

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Integrations

Inbound leads (contact form, project brief, MCP inquiries) are synced to GoHighLevel via a GHL workflow Inbound Webhook. Set the `GHL_INBOUND_WEBHOOK_URL` secret (a Cloudflare Worker secret) to the webhook URL from your GHL workflow. If unset, the sync is skipped and form submissions are unaffected.
