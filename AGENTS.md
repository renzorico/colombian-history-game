# AGENTS.md — rules for every AI tool on this project

Read by Claude Code (via `CLAUDE.md`), Codex (natively) and any local-model script. `MASTERPLAN.md` is the source of truth; this file is the short version of its rules.

## Project

Expedición: browser game on Colombian history, pre-Columbian to today. Content is structured claims in git with sources; independent cross-vendor review. Status: Phase 0 (no app code yet).

Planned stack: Astro + TypeScript strict, React islands, MapLibre, Cloudflare Pages, Supabase (later). Scripts: Python 3 stdlib in `ops/bin/`.

Run a local review: `python3 ops/bin/local-review.py --prompt <prompt.md> --files <files> --out ops/reports/<name>.md --backend llama-server`

## Always

1. Read `MASTERPLAN.md` §4 (editorial integrity) and §6 (orchestration) before content work.
2. Write one bitácora entry in `BITACORA.md` per session or run, using its format.
3. Work on a branch; open a PR. Never push to `main`.
4. Record every significant decision as an ADR in `docs/adr/`.
5. Run `uv run ops/bin/validate.py` and `uv run pytest -q tests` before opening a PR.

## Content rules

1. One atomic claim per file in `content/claims/`. No facts inside UI code.
2. Every claim cites at least 1 T1 or T2 source with an exact locator and a quoted passage. Contested claims need 2 independent sources from different institutional positions.
3. Never cite Wikipedia, Wikidata, blogs or AI output. Use them only to find real sources.
4. Archive every source URL (Wayback Machine) when adding it.
5. Tag every text as `fact`, `interpretation` or `debate`.
6. Follow `docs/editorial/glosario.md` for loaded terms. Apply the symmetry test.
7. Events less than 10 years old: data and documented facts only, no interpretation.
8. Never set a claim's status beyond what your role allows (see below).

## Roles and status limits

| Role | Tool | May set status up to |
|---|---|---|
| Investigador | Claude | `sourced` |
| Verificador | Codex (OpenAI) | `verified` |
| Revisor de neutralidad | Codex (OpenAI) | `neutrality_checked` |
| Editor humano | Renzo only | `human_reviewed`, `published` |

The checker must be from a different vendor than the author. If you wrote it, you do not verify it. When ChatGPT quota is out, a local non-Anthropic model may review Claude's work; its verdict is `provisional`.

## Usage rules

Follow `MASTERPLAN.md` §6.5: deterministic checks before any LLM, small inputs, the cheapest model tier that works, max 1 Codex run in parallel, `gpt-6.2-astra` only for milestone audits with Renzo's OK. Log model, effort and tokens in the bitácora.
When you disagree with a check, do not override it: write the disagreement in the PR and escalate.

## Code rules

- TypeScript strict, no `any`. Run `npx tsc --noEmit` after changes.
- Secrets only in env vars; `.env*` is gitignored.
- Supabase: RLS on every table. Students are pseudonymous; collect no personal data from minors.
- Accessibility (WCAG 2.2 AA) and low-end devices are requirements, not extras.
