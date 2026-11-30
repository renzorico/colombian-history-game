# Decision records (ADR)

One file per decision with lasting impact: architecture, editorial rules, process.
File name: `NNNN-short-title.md`. Numbers never change. A replaced decision is marked `Superseded by NNNN`, not deleted.

## Template

```markdown
# NNNN — Title

- **Status:** proposed | accepted | superseded by NNNN
- **Date:** YYYY-MM-DD
- **Author:** <human or tool + model>
- **Reviewed by:** <tool + model, provisional or not> ; approved by Renzo on YYYY-MM-DD

## Context
What forces the decision.

## Options
What was considered, with trade-offs.

## Decision
What we do.

## Consequences
What gets easier, what gets harder, what to watch.
```

## Index

| # | Title | Status |
|---|---|---|
| 0001 | Content as code: atomic claims in git | accepted |
| 0002 | Stack: Astro, Cloudflare Pages, local-first progress, Supabase | accepted |
| 0003 | Independent cross-vendor review, enforced by the validator | accepted |
