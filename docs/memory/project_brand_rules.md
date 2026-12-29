---
name: brand-rules
description: Brand rules: copy says I not we, no prices on the site, homepage colors are charcoal/red/warm white, other pages black and gold.
metadata:
  type: project
---

## Voice and copy

- Copy speaks as **"I"**, never "we".
- **No prices on the website.** Visitors send an inquiry, because every business and project is different. Decided 2026-12-29. Not yet applied on `main` that day: `/pricing` and its search data still list prices.
- Tone: creative, modern, premium, direct, personal.
- The homepage establishes design and web development before any talk of process.

## Colors and fonts

`main` currently has two looks:

| Where | Colors | Fonts |
|---|---|---|
| Homepage (`src/components/cx/cx-base.css`) | charcoal `#0d0d0f`, red `#e0121a`, warm white `#f4efe6` | Anton headings, Archivo body |
| Other pages (`src/styles.css`) | near-black `#0b0a08`, gold `#e5c158` | Cormorant Garamond headings, Manrope body |

On the homepage, variables named `--gold` hold **red** values. Whether the other pages should move to red is not recorded; ask before restyling either one.

*Source: Rory's stated rules; src/components/cx/cx-base.css, src/styles.css*
