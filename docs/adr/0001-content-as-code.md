# 0001 — Content as code: atomic claims in git

- **Status:** accepted
- **Date:** 2026-11-29
- **Author:** Claude Code, Opus 5.5
- **Reviewed by:** pending; approved by Renzo on 2026-11-29

## Context

Every statement in the game must be traceable to its sources and checkable by a teacher in under 2 minutes (MASTERPLAN §1). Content is written and checked by several agents from different vendors, plus Renzo. We need a format that is reviewable line by line, versioned, and checkable by machines.

## Options

1. **Headless CMS or database** (e.g. Supabase tables). Easy editing UI; but changes are not diffable in PRs, reviews by agents need API access, and history is weak.
2. **Long Markdown articles per era.** Easy to write; but one article mixes many claims, so a source cannot be tied to one sentence, and verification is all-or-nothing.
3. **One atomic claim per YAML file in git, validated by JSON Schema.** Diffable, reviewable per claim, works with every tool (Claude, Codex, local models, CI). Needs a validator and some discipline.

## Decision

Option 3.

- `content/claims/era-NN/<id>.yml`: one checkable statement each. File name = `id`.
- `content/sources/<id>.yml`: one bibliographic record each, reused by many claims.
- Contract: JSON Schema in `schemas/` (language-neutral: the Python tooling and the TypeScript app both validate against the same files).
- Dates are stored as astronomical years (negative = BCE; 1 BCE = 0) with a `precision` and a human `display_es`, so deep prehistory, circa dates and ranges all sort and compare.
- IDs are stable once a claim is `published`. Fixes change the content and add a `review_log` entry; they never reuse an ID for a different statement.
- `ops/bin/validate.py` enforces the schema plus cross-file rules (see ADR 0003) and runs in CI on every PR.

## Consequences

- Easier: per-claim review, blind verification, diffs, audits, offline builds.
- Harder: writing is slower than prose; narrative text (era intros, ficha text) is built from claims later, and needs its own rule so no unsourced statement slips into prose. To be decided before Phase 2 (ADR pending).
- Watch: number of files. ~60 claims per era × 11 eras is fine for git.
