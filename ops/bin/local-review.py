#!/usr/bin/env python3
"""Run an independent review with a local model (free, no usage limits).

Used when ChatGPT quota is out. Local models are not from Anthropic, so they can
review Claude's work, but the verdict is provisional: no web search, weaker than Codex.

Backends:
  ollama        Ollama at localhost:11434 (e.g. qwen3:14b)
  llama-server  llama.cpp's OpenAI-compatible server at localhost:8081 (gpt-oss-20b).
                Start it first:  ops/bin/start-gpt-oss.sh

Usage:
  ops/bin/local-review.py --prompt ops/prompts/plan-review.md \
      --files MASTERPLAN.md AGENTS.md --out ops/reports/x.md \
      [--backend ollama --model qwen3:14b | --backend llama-server --model gpt-oss-20b]
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path

OLLAMA_URL = "http://localhost:11434/api/chat"
LLAMA_SERVER_URL = "http://127.0.0.1:8081/v1/chat/completions"
DEFAULT_BACKEND = "ollama"
DEFAULT_MODELS = {"ollama": "qwen3:14b", "llama-server": "gpt-oss-20b"}
DEFAULT_CONTEXT_TOKENS = 24576
DEFAULT_REASONING_EFFORT = "medium"
DEFAULT_TIMEOUT_SECONDS = 1800
TEMPERATURE = 0.2
# Caps reasoning + answer. gpt-oss at high effort looped past 23k tokens without answering.
MAX_OUTPUT_TOKENS = 12000
LOCAL_NOTICE = (
    "You run locally with NO web access. For any factual claim you cannot check "
    "from the provided files, write 'UNVERIFIED (no web)' instead of guessing."
)


@dataclass
class ReviewResult:
    text: str
    prompt_tokens: int
    output_tokens: int
    truncated: bool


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


def post_json(url: str, payload: dict) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=DEFAULT_TIMEOUT_SECONDS) as response:
        return json.load(response)


def call_ollama(
    model: str, messages: list[dict[str, str]], context_tokens: int
) -> ReviewResult:
    result = post_json(
        OLLAMA_URL,
        {
            "model": model,
            "messages": messages,
            "stream": False,
            "options": {"num_ctx": context_tokens, "temperature": TEMPERATURE},
        },
    )
    prompt_tokens = result.get("prompt_eval_count", 0)
    return ReviewResult(
        text=result["message"]["content"],
        prompt_tokens=prompt_tokens,
        output_tokens=result.get("eval_count", 0),
        truncated=prompt_tokens >= context_tokens
        or result.get("done_reason") == "length",
    )


def call_llama_server(
    model: str, messages: list[dict[str, str]], reasoning_effort: str
) -> ReviewResult:
    result = post_json(
        LLAMA_SERVER_URL,
        {
            "model": model,
            "messages": messages,
            "temperature": TEMPERATURE,
            "max_tokens": MAX_OUTPUT_TOKENS,
            "chat_template_kwargs": {"reasoning_effort": reasoning_effort},
        },
    )
    choice = result["choices"][0]
    usage = result.get("usage", {})
    return ReviewResult(
        text=choice["message"].get("content") or "",
        prompt_tokens=usage.get("prompt_tokens", 0),
        output_tokens=usage.get("completion_tokens", 0),
        truncated=choice.get("finish_reason") == "length",
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prompt", type=Path, required=True)
    parser.add_argument("--files", type=Path, nargs="+", required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--backend", choices=DEFAULT_MODELS, default=DEFAULT_BACKEND)
    parser.add_argument("--model", help="defaults per backend: %(default)s")
    parser.add_argument(
        "--ctx", type=int, default=DEFAULT_CONTEXT_TOKENS, help="ollama only"
    )
    parser.add_argument(
        "--effort",
        choices=["low", "medium", "high"],
        default=DEFAULT_REASONING_EFFORT,
        help="llama-server (gpt-oss) only",
    )
    args = parser.parse_args()
    model = args.model or DEFAULT_MODELS[args.backend]
    messages = build_messages(args.prompt, args.files)

    started = time.time()
    try:
        if args.backend == "ollama":
            review = call_ollama(model, messages, args.ctx)
        else:
            review = call_llama_server(model, messages, args.effort)
    except urllib.error.URLError as error:
        print(
            f"{args.backend} call failed: {error}. Is the server running?",
            file=sys.stderr,
        )
        return 1

    if review.truncated:
        print(
            "Output or input hit the context limit; raise the context.", file=sys.stderr
        )
        return 1
    if not review.text.strip():
        print(
            f"Model returned an empty answer ({review.output_tokens} tokens). "
            "Check the chat template.",
            file=sys.stderr,
        )
        return 1

    header = (
        f"<!-- local review | backend={args.backend} | model={model} "
        f"| prompt_tokens={review.prompt_tokens} | output_tokens={review.output_tokens} "
        f"| seconds={time.time() - started:.0f} | status=provisional -->\n\n"
    )
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(header + review.text, encoding="utf-8")
    print(f"Wrote {args.out} ({review.prompt_tokens} in, {review.output_tokens} out)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
