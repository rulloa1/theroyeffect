---
name: brand-rules
description: Brand rules: copy says I not we, no prices on the site, and every page uses charcoal, red and warm white (black and gold is retired).
metadata:
  type: project
---

## Voice and copy

- Copy speaks as **"I"**, never "we".
- **No prices on the website.** Visitors send an inquiry, because every business and project is different. Decided 2026-12-29. Shipped to `main` in PR #28: `/pricing` is an inquiry form.
- Tone: creative, modern, premium, direct, personal.
- The homepage establishes design and web development before any talk of process.

## Colors

**Every page uses charcoal, red and warm white.** Decided 2026-12-29. The black and gold look from PR #24 is retired; do not add new gold.

PR #28 moved the whole site over. The main values are in `src/styles.css`: charcoal `#1b1c1f`, red `#ff5647`, warm white `#f3ede0`. Red buttons take charcoal text, because white on this red is hard to read. Emails use the same red.

Variables named `--gold` hold **red** values in the red theme. The name is left over.

*Source: Rory's stated rules; src/styles.css, PR #28*
