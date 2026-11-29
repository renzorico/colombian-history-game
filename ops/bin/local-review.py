#!/usr/bin/env python3
"""Run an independent review with a local Ollama model (free, no usage limits).

Used when ChatGPT quota is out. The model is not from Anthropic, so it can review
Claude's work, but its verdict is provisional: no web search, weaker than Codex.

Usage:
  ops/bin/local-review.py --prompt ops/prompts/plan-review.md \
      --files MASTERPLAN.md AGENTS.md --out ops/reports/x.md [--model qwen3:14b]
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

OLLAMA_URL = "http://localhost:11434/api/chat"
DEFAULT_MODEL = "qwen3:14b"
DEFAULT_CONTEXT_TOKENS = 24576
DEFAULT_TIMEOUT_SECONDS = 1800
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


def call_ollama(
    model: str, messages: list[dict[str, str]], context_tokens: int
) -> dict:
    payload = {
        "model": model,
        "messages": messages,
        "stream": False,
        "options": {"num_ctx": context_tokens, "temperature": 0.2},
    }
    request = urllib.request.Request(
        OLLAMA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=DEFAULT_TIMEOUT_SECONDS) as response:
        return json.load(response)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prompt", type=Path, required=True)
    parser.add_argument("--files", type=Path, nargs="+", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--ctx", type=int, default=DEFAULT_CONTEXT_TOKENS)
    args = parser.parse_args()

    started = time.time()
    try:
        result = call_ollama(
            args.model, build_messages(args.prompt, args.files), args.ctx
        )
    except urllib.error.URLError as error:
        print(
            f"Ollama call failed: {error}. Is `ollama serve` running?", file=sys.stderr
        )
        return 1

    prompt_tokens = result.get("prompt_eval_count", 0)
    if prompt_tokens >= args.ctx:
        print(
            f"Input filled the context ({prompt_tokens} tokens); raise --ctx.",
            file=sys.stderr,
        )
        return 1

    review = result["message"]["content"]
    header = (
        f"<!-- local review | model={args.model} | prompt_tokens={prompt_tokens} "
        f"| output_tokens={result.get('eval_count', 0)} | seconds={time.time() - started:.0f} "
        f"| status=provisional -->\n\n"
    )
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(header + review, encoding="utf-8")
    print(f"Wrote {args.out} ({prompt_tokens} in, {result.get('eval_count', 0)} out)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
