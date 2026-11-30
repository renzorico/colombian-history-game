#!/usr/bin/env python3
"""Run an independent review of documents with a local model (free, no usage limits).

Used when ChatGPT quota is out. Local models are not from Anthropic, so they can
review Claude's work, but the verdict is provisional: no web search, weaker than Codex.

Reviewers (ops/lib/llm.py):
  qwen3    Ollama, qwen3:14b
  gpt-oss  llama.cpp server, gpt-oss-20b. Start it first:  ops/bin/start-gpt-oss.sh

Usage:
  uv run ops/bin/local-review.py --prompt ops/prompts/plan-review.md \
      --files MASTERPLAN.md AGENTS.md --out ops/reports/x.md [--reviewer gpt-oss] [--effort medium]
"""
from __future__ import annotations

import argparse
import dataclasses
import sys
import time
import urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib import llm  # noqa: E402

LOCAL_REVIEWERS = ["qwen3", "gpt-oss"]
LOCAL_NOTICE = (
    "You run locally with NO web access. For any factual claim you cannot check "
    "from the provided files, write 'UNVERIFIED (no web)' instead of guessing."
)


def build_messages(prompt_path: Path, file_paths: list[Path]) -> list[dict[str, str]]:
    """Inline the files into the prompt, since the local model cannot read the disk."""
    documents = "\n\n".join(
        f"=== FILE: {path.name} ===\n{path.read_text(encoding='utf-8')}"
        for path in file_paths
    )
    return [
        {"role": "system", "content": LOCAL_NOTICE},
        {
            "role": "user",
            "content": f"{prompt_path.read_text(encoding='utf-8')}\n\n{documents}",
        },
    ]


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--prompt", type=Path, required=True)
    parser.add_argument("--files", type=Path, nargs="+", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--reviewer", choices=LOCAL_REVIEWERS, default="qwen3")
    parser.add_argument(
        "--effort", choices=["low", "medium", "high"], help="gpt-oss only"
    )
    args = parser.parse_args()

    reviewer = llm.REVIEWERS[args.reviewer]
    if args.effort:
        reviewer = dataclasses.replace(reviewer, effort=args.effort)

    started = time.time()
    try:
        result = llm.call(reviewer, build_messages(args.prompt, args.files))
    except (llm.LlmError, urllib.error.URLError) as error:
        print(f"{args.reviewer} review failed: {error}", file=sys.stderr)
        return 1

    header = (
        f"<!-- local review | reviewer={reviewer.tool} | model={reviewer.model} | effort={reviewer.effort} "
        f"| prompt_tokens={result.prompt_tokens} | output_tokens={result.output_tokens} "
        f"| seconds={time.time() - started:.0f} | status=provisional -->\n\n"
    )
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(header + result.text, encoding="utf-8")
    print(f"Wrote {args.out} ({result.prompt_tokens} in, {result.output_tokens} out)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
