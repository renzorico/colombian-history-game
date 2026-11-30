# Expedición

A browser game about the history of Colombia, from the first human settlement to today. Every statement in the game links to its sources, and every claim is checked by independent AI reviewers from a different vendor than its author.

Status: planning (Phase 0). See [MASTERPLAN.md](MASTERPLAN.md) for the plan and [BITACORA.md](BITACORA.md) for the log of progress and decisions.

## Repo layout

| Path | What |
|---|---|
| `MASTERPLAN.md` | Vision, editorial rules, agent roles, stack, roadmap |
| `BITACORA.md` | Append-only log: what, why, how |
| `AGENTS.md` | Rules every AI tool follows (`CLAUDE.md` points to it) |
| `ops/prompts/` | Versioned review prompts and rubrics |
| `ops/bin/` | Orchestration scripts |
| `ops/reports/` | Review and audit reports |
| `content/` | Claims and sources (YAML), see `docs/adr/0001` |
| `schemas/` | JSON Schema contract for content |
| `docs/adr/` | Decision records |
| `tests/` | Tests for the tooling |

## Setup

Requirements: Python 3.10+, [uv](https://docs.astral.sh/uv/), [Ollama](https://ollama.com) with `qwen3:14b`, and llama.cpp (`brew install llama.cpp`) for gpt-oss-20b, Codex CLI, Claude Code.

```bash
ollama pull qwen3:14b
ollama pull hf.co/ggml-org/gpt-oss-20b-GGUF
```

The second pull only downloads the gpt-oss file; it is served by llama.cpp, not Ollama:

```bash
ops/bin/start-gpt-oss.sh
```

## Play the prototype

```bash
npm --prefix app install
```

```bash
npm --prefix app run dev
```

Open http://localhost:4321. Prototype content is unverified.

## Validate content

```bash
uv run ops/bin/validate.py
```

```bash
uv run pytest -q tests
```

Both run in CI on every PR (`.github/workflows/content.yml`).

## Run a local independent review

```bash
python3 ops/bin/local-review.py --prompt ops/prompts/plan-review.md --files MASTERPLAN.md AGENTS.md --out ops/reports/review.md --reviewer gpt-oss
```

## Environment variables

None yet. See `.env.example`.

## Licence

All rights reserved. No licence is granted to copy, modify or distribute this work.
