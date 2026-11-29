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

## Setup

Requirements: Python 3.10+, [Ollama](https://ollama.com) with `qwen3:14b` and `gpt-oss:20b`, Codex CLI, Claude Code.

```bash
ollama pull qwen3:14b
ollama pull gpt-oss:20b
```

## Run a local independent review

```bash
python3 ops/bin/local-review.py --prompt ops/prompts/plan-review.md --files MASTERPLAN.md AGENTS.md --out ops/reports/review.md --model gpt-oss:20b
```

## Environment variables

None yet. See `.env.example`.

## Licence

All rights reserved. No licence is granted to copy, modify or distribute this work.
