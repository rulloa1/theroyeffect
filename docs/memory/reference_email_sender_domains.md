---
name: email-sender-domains
description: Transactional email sends through Resend from noreply@theroyeffect.com.
metadata:
  type: reference
---

Transactional email goes through the Resend API, reading `RESEND_API_KEY` server-side.

- From: `The Roy Effect <noreply@theroyeffect.com>`
- `theroyeffect.com` must be a verified sending domain in Resend, or every send fails with a 403.

*Source: src/lib/email-templates/send-email.ts*
