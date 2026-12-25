---
name: ai-provider-order
description: Drafting tries Groq, Cloudflare, Gemini, then OpenRouter, using whichever have keys configured.
metadata:
  type: reference
---

`src/lib/ai-gateway.server.ts` is server-only and tries each configured provider in order until one succeeds:

1. **Groq** — `GROQ_API_KEY`
2. **Cloudflare Workers AI** — `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`
3. **Gemini** — `GOOGLE_API_KEY`
4. **OpenRouter** — `OPENROUTER_API_KEY`

Providers that don't train on prompts come first, because drafts carry client details.

*Source: src/lib/ai-gateway.server.ts*
