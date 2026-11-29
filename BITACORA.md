# Bitácora

Append-only log of progress, changes, and the why and how behind them. Newest entry first.
Decisions with lasting impact also get an ADR in `docs/adr/`.

## Entry format

```
## YYYY-MM-DD — <short title>
- **Who:** <human | tool + model> (role)
- **What:** what was done or decided
- **Why:** the reason
- **How:** method, prompts, sources, commands
- **Result:** outcome, files changed, links to reports
- **Verification:** not verified | verified by <tool + model> | human-reviewed by <name>
- **Next:** the next action
```

---

## 2026-11-29 — Masterplan v0.2: audience, free-tools rule, usage rules, first local review

- **Who:** Renzo (decisions) + Claude Code, Opus 5.5 (Orquestador) + Ollama `qwen3:14b` (independent reviewer, provisional)
- **What:**
  - Decisions by Renzo: name Expedición; audience open to everyone with schools as one entry point; Renzo + independent agents as the only reviewers; free, commercial-use-allowed tools only; repo public for now, private later.
  - Plan changes: two modes (explorador / aula); local-first progress, so no account is needed; Vercel Hobby replaced by Cloudflare Pages (Vercel's free plan is non-commercial); Next.js replaced by Astro (less JS for low-end devices, static fiche pages); usage rules §6.5 (deterministic checks first, model tiers, fallback chain); `gpt-oss:20b` added as a local reviewer.
  - New tool: `ops/bin/local-review.py` runs any review prompt on a local Ollama model.
- **Why:** The Codex review ran out of ChatGPT quota. Waiting 5 hours was not acceptable. A local model from a non-Anthropic vendor keeps the review independent of Claude at zero cost.
- **How:** `ops/bin/local-review.py --prompt ops/prompts/plan-review.md --files MASTERPLAN.md AGENTS.md`, `qwen3:14b`, 7,916 tokens in, 1,575 out, 154 s. Report: `ops/reports/2026-11-29-plan-review-qwen3-14b.md`.
- **Result:** Triage of the qwen3 findings (by Claude, the author; Renzo to confirm):
  - Accepted: missing Pacific and Insular coverage → coverage rule per era and Tumaco–La Tolita added to Era 2; bias panel → campesino persona added, per-era personas allowed; T3 press → inclusion criteria defined.
  - Already covered: third model family in the chain (§6.3); Supabase limits (local-first).
  - Rejected: cut Era 10 (the recent-history rule already keeps it small; dropping the present breaks "until now"); LGBTQ+ and youth personas as base set (kept as per-era options where relevant to the topic).
  - Not checked: the law and curriculum claims (no web access). Left for Codex.
- **Verification:** Provisional (local model, no web). The review was shallow: 6 findings, no factual checks.
- **Next:** Second-opinion review with `gpt-oss:20b`; Codex (`gpt-6.2-sol`, medium) re-run after 23:10 for facts on law and curriculum.

## 2026-11-29 — Masterplan v0.1

- **Who:** Renzo + Claude Code, Opus 5.5 (Orquestador)
- **What:** Created `MASTERPLAN.md` (vision, concept, editorial integrity system, multi-agent roles, stack, roadmap, risks), `BITACORA.md`, `AGENTS.md`.
- **Why:** Start of the project. The plan fixes the rules (sources, neutrality, cross-vendor review) before any content or code exists, so later work can be checked against them.
- **How:** Looked at the reference (Terra, xiuxiuejar.com) to define what this project must not copy. Checked local tooling: Codex CLI 0.167 (ChatGPT login), Ollama with `qwen3:14b`, `qwen2.5:14b-instruct`, `nomic-embed-text`, on an M4 Pro with 24 GB.
- **Result:** Draft plan with 6 open decisions (§11).
- **Verification:** Not verified. Independent review by Codex (`gpt-6.2-astra`, high, prompt `ops/prompts/plan-review.md`) failed partway: ChatGPT plan usage limit reached after ~66k tokens, resets 23:10. No report produced. No fallback to a Claude review, because it would not be independent.
- **Lesson:** One high-effort plan review with web search used the remaining ChatGPT quota. Codex runs need a budget check before starting (add to `ops/bin/` in Phase 0).
- **Next:** Rerun the review after the reset; Renzo answers the open decisions; then Phase 0 (repo setup).
