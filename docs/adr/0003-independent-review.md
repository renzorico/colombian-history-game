# 0003 — Independent cross-vendor review, enforced by the validator

- **Status:** accepted
- **Date:** 2026-11-29
- **Author:** Claude Code, Opus 5.5
- **Reviewed by:** pending; approved by Renzo on 2026-11-29

## Context

AI-written history can contain invented facts, misread sources and framing bias. A model reviewing its own vendor's output shares its blind spots. Rules written only in prose (AGENTS.md) depend on every agent following them. Usage limits (ChatGPT quota ran out on 2026-11-29) mean the preferred reviewer is not always available.

## Decision

1. **Vendor separation.** A claim's verifier must come from a different vendor than its author. Vendors are mapped from tool names in `ops/tooling/vendors.yml` (e.g. `claude-code` → anthropic, `codex` → openai, `gpt-oss-20b` → openai, `qwen3` → alibaba).
2. **Blind input.** The verifier gets the claim and its source excerpts only, never the author's notes or reasoning.
3. **Provisional reviews.** Local models have no web access. Their passes are recorded with `provisional: true` and cannot move a claim to `verified`.
4. **Status gates, checked by `ops/bin/validate.py` in CI**, so a wrong status fails the PR:

| Status | Needs |
|---|---|
| `draft` | schema only |
| `sourced` | ≥ 1 source with locator and quote; T3-only is not enough |
| `verified` | + a non-provisional `pass` by role `verificador` from a different vendor than the author |
| `neutrality_checked` | + a non-provisional `pass` by role `neutralidad` from a different vendor than the author |
| `human_reviewed` / `published` | + a `pass` by role `editor` with tool `human` |

5. **Contested claims** need ≥ 2 sources from different publishers and a `perspectives` reference.
6. **Fallback chain** (MASTERPLAN §6.5): Codex → local non-Anthropic model (provisional) → queue for the next quota window. Never Claude reviewing Claude.

## Consequences

- The rule holds even if an agent ignores AGENTS.md: CI rejects the status.
- `review_log` becomes the audit trail per claim; the "¿Cómo lo sabemos?" panel reads it.
- Weak point: `review_log` entries are written by the scripts that run reviews, and a careless agent could fake one. Mitigation: review entries must point to a report file in `ops/reports/` that exists (checked by the validator), and the monthly re-audit samples published claims.
