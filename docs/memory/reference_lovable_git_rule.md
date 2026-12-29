---
name: lovable-git-rule
description: Never rewrite published git history; the rule in AGENTS.md stays binding until the repo is disconnected from Lovable.
metadata:
  type: reference
---

**Never rewrite published history** — no force pushing, and no rebasing, amending or squashing commits that are already pushed.

The code no longer uses Lovable, but `AGENTS.md` still describes this repository as connected to it, and a rewrite there would likely lose the project history. The rule is binding until the last step of `docs/leaving-lovable.md` is done: disconnect the repository, then remove the notice from `AGENTS.md`.

Corollary: keep the connected branch in a working state.

*Source: AGENTS.md, docs/leaving-lovable.md*
