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

## 2026-11-29 — Phase 0, Pass B (checkpoint): source checker and blind verify step

- **Who:** Claude Code, Opus 5.5 (Orquestador) + `gpt-oss-20b` (verificador, provisional)
- **What:** `ops/lib/` (shared `llm.py` backends with reviewer tiers and quota detection, `sources.py`, `content.py`); `ops/bin/check-sources.py` (fetch, verbatim quote match, Wayback archive); `ops/bin/verify-claims.py` (vendor check, deterministic gate, blind rubric `ops/prompts/verify-claim.md`, report, review_log, status); `local-review.py` now uses the shared backends (`--reviewer gpt-oss|qwen3`). New dependency: `ruamel.yaml` (MIT) to edit YAML without losing comments.
- **Why:** Phase 0 exit criterion: a claim passes the pipeline automatically.
- **How:** `check-sources.py --archive`: quote found; reused an existing Wayback snapshot (2026-10-19). `verify-claims.py --reviewer auto`: Codex quota out, fell back to gpt-oss: `pass`, provisional, 1,185 tokens in, 424 out. Claim stays `sourced` (correct per ADR 0003).
- **Result:** Pipeline works end to end up to the provisional verdict. Missing: a non-provisional Codex pass, and tests for the new scripts.
- **Incident:** Running gpt-oss-20b (12 GB) made the laptop unusable for anything else, and two Claude sessions ended mid-run. **Rule from now on:** local LLM jobs run only when Renzo is not using the laptop (or at night), with the smallest context that fits; prefer Codex bulk tier for short checks.
- **Verification:** Not verified (tooling).
- **Next:** Paused by Renzo's decision to build a playable prototype first, so he can test and give feedback. Resume Pass B (tests, Codex run), then C and D.

## 2026-11-29 — Phase 0, Pass A: ADRs, schemas, validator, first claim, CI

- **Who:** Renzo (go-ahead) + Claude Code, Opus 5.5 (Orquestador)
- **What:**
  - Merged PR #1. Phase 0 split into 4 passes: A (schemas, validator, CI), B (source checker + verify step end to end), C (editorial docs + `docs/licencias.md`), D (design direction).
  - ADRs 0001 (content as code), 0002 (stack), 0003 (independent review enforced by the validator), all `proposed`.
  - `schemas/claim.schema.json`, `schemas/source.schema.json`; `ops/tooling/vendors.yml` (tool → vendor map).
  - `ops/bin/validate.py`: schema, id/file/era consistency, source existence, T3-only rule, contested → 2 publishers, and the status gates of ADR 0003 (different-vendor verifier, provisional passes never count, editor must be human, report files must exist).
  - `tests/test_validate.py`: 13 tests, one per rule, proving each rule rejects the case it exists for.
  - CI: `.github/workflows/content.yml` runs tests and validator on every PR.
  - First real claim: `c-10-ley-1874-historia-obligatoria` with source `s-ley-1874-2017` (Art. 1 quoted verbatim). Status `sourced`.
- **Why:** MASTERPLAN §9: Phase 0 is done when a claim passes the full pipeline automatically. Rules in prose can be ignored by an agent; rules in CI cannot.
- **How:** Python + `uv` (new dependencies: `pyyaml`, `jsonschema`; dev: `pytest`, all MIT). Law text fetched from `secretariasenado.gov.co` and read directly. Claude authored the claim, so Claude cannot verify it: next step is Codex.
- **Result:** `validate.py`: 1 claim, 1 source, 0 errors. Tests: 13 passed.
- **Fact check of the plan:** Ley 1874 de 2017 confirmed from the primary text: dated 27 Dec 2017, Diario Oficial 50.459, Art. 1 "restablecer la enseñanza obligatoria de la Historia de Colombia". The MASTERPLAN §5 reference is correct. Pending independent verification.
- **Verification:** Not verified (author: Claude).
- **Next:** Pass B: source checker (fetch, Wayback archive, quote match) and the verify step (Codex `gpt-6.2-sol` medium, fallback gpt-oss) moving this claim to `verified`.

## 2026-11-29 — gpt-oss-20b via llama.cpp; second independent plan review

- **Who:** Claude Code, Opus 5.5 (Orquestador) + `gpt-oss-20b` (OpenAI open weights) on llama.cpp (independent reviewer, provisional)
- **What:** Installed llama.cpp 1.1.0 (`brew install llama.cpp`, MIT). Added `ops/bin/start-gpt-oss.sh` (serves gpt-oss on `127.0.0.1:8081`) and a `--backend llama-server` option to `ops/bin/local-review.py`, which also now fails loudly on empty or truncated answers. Ran the plan review.
- **Why:** Ollama cannot run the Hugging Face gpt-oss GGUF (see entry below). llama.cpp is what the file was built for.
- **How:** First run at `--effort high` looped: 23k tokens of reasoning, no answer, killed. Rerun at `--effort medium` with a 12k output cap: 7,996 tokens in, 9,780 out, 322 s, ~25 tokens/s. Report: `ops/reports/2026-11-29-plan-review-gpt-oss-20b.md`.
- **Result:** 18 findings. Triage (by Claude, the author; Renzo to confirm):
  - Accepted: automated verb comparison for the symmetry test; export/import of local progress; WCAG 2.2 AA check in the Phase 2 done criteria; MVP gate (Phases 0–3 are the MVP; re-estimate after); "Virreinato" named in Era 4.
  - Already covered: Caribbean/Pacific/Insular coverage and Afro-Colombian threads (coverage rule added after the qwen3 review); verify Supabase and Cloudflare terms (Phase 0, `docs/licencias.md`).
  - Rejected as factually wrong about the plan: "Era 2 excludes Tairona and Zenú" (both are listed); "six personas but policy says five" (the plan never says five).
  - Rejected on substance: reclassify IGAC to T2/T3 (it is the official cartographic authority, a primary data source); reclassify JEP to T3 (its rulings are primary documents; the plan already requires naming its mandate and never using it alone); extend Conquista to 1492 (no European expedition reached this territory before 1499; to verify in Phase 1); mandatory external historians (Renzo's decision; mitigated in §4.5 and the risk table).
  - Open: law and curriculum facts still unverified by anything with web access. Codex next.
- **Verification:** Provisional (local, no web). Better than qwen3 (more findings, sharper on process) but 2 of 18 findings misread the plan, so local reviews need triage, not blind acceptance.
- **Lesson:** gpt-oss-20b at high effort can loop; use medium and always cap output.
- **Next:** Codex (`gpt-6.2-sol`, medium) after 23:10 for the factual checks; then commit and open the PR.

## 2026-11-29 — Repo bootstrap; gpt-oss:20b download blocked

- **Who:** Renzo + Claude Code, Opus 5.5
- **What:** Ran `new-project`: git, `.gitignore`, `.env.example`, `README.md`, `CLAUDE.md` → `@AGENTS.md`; public repo https://github.com/renzorico/colombian-history-game (public by Renzo's decision; all rights reserved).
- **Why:** Version control before any content or code; git is the agents' message bus.
- **How:** `gh repo create --public --source=. --push`.
- **Result:** Repo live. `ollama pull gpt-oss:20b` failed: `dial tcp 172.64.66.1:443: i/o timeout` to Ollama's blob storage (`*.r2.cloudflarestorage.com`). Plain TCP to that IP also fails from this machine, so the network blocks it; this is not an Ollama bug. Hugging Face is reachable (HTTP 200).
- **Verification:** Not applicable.
- **Next:** Either pull the same weights from Hugging Face (`ollama pull hf.co/ggml-org/gpt-oss-20b-GGUF`) or check the network/VPN; until then `qwen3:14b` is the local reviewer.
- **Update (same day):** Pulled `hf.co/ggml-org/gpt-oss-20b-GGUF` (12 GB) OK, but it returns empty answers in Ollama 0.33. Cause: that GGUF's Ollama template sets `<|channel|>` and `<|message|>` as stop tokens, and gpt-oss opens every reply with them. Removing those stop tokens still gave empty output, and `RENDERER gpt-oss` is not supported by the HF import. Stopped after 3 attempts. The wrong assumption was that this GGUF behaves like Ollama's library model; it is built for llama.cpp. Broken alias removed; the blob is kept for a llama.cpp option.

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
