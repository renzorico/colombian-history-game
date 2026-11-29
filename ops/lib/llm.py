"""Reviewer backends: Codex CLI (OpenAI, paid quota) and local models (free).

All backends take a list of chat messages and return an LlmResult. Callers never
talk to a model directly, so usage rules (MASTERPLAN §6.5) live in one place.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
import urllib.request
from dataclasses import dataclass
from pathlib import Path

OLLAMA_URL = "http://localhost:11434/api/chat"
LLAMA_SERVER_URL = "http://127.0.0.1:8081/v1/chat/completions"
TIMEOUT_SECONDS = 1800
TEMPERATURE = 0.2
# Caps reasoning + answer. gpt-oss at high effort looped past 23k tokens without answering.
MAX_OUTPUT_TOKENS = 12000
CODEX_USAGE_LIMIT_MARKER = "usage limit"


class LlmError(RuntimeError):
    """The model call failed or returned nothing usable."""


class QuotaExhausted(LlmError):
    """The paid plan's usage window is used up; fall back or queue (MASTERPLAN §6.5)."""


@dataclass(frozen=True)
class Reviewer:
    """A model that can review. `tool` must exist in ops/tooling/vendors.yml."""

    tool: str
    model: str
    backend: str  # codex | llama-server | ollama
    effort: str
    provisional: bool


# Default tiers (MASTERPLAN §6.5). Heavy tier (gpt-6.2-astra) is never a default.
REVIEWERS = {
    "codex": Reviewer("codex", "gpt-6.2-sol", "codex", "medium", provisional=False),
    "codex-bulk": Reviewer("codex", "gpt-6-luna", "codex", "low", provisional=False),
    "gpt-oss": Reviewer(
        "gpt-oss-20b", "gpt-oss-20b", "llama-server", "medium", provisional=True
    ),
    "qwen3": Reviewer("qwen3", "qwen3:14b", "ollama", "medium", provisional=True),
}


@dataclass(frozen=True)
class LlmResult:
    text: str
    prompt_tokens: int
    output_tokens: int


def _post_json(url: str, payload: dict) -> dict:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        return json.load(response)


def call_ollama(
    model: str, messages: list[dict[str, str]], context_tokens: int = 24576
) -> LlmResult:
    result = _post_json(
        OLLAMA_URL,
        {
            "model": model,
            "messages": messages,
            "stream": False,
            "options": {"num_ctx": context_tokens, "temperature": TEMPERATURE},
        },
    )
    prompt_tokens = result.get("prompt_eval_count", 0)
    if prompt_tokens >= context_tokens or result.get("done_reason") == "length":
        raise LlmError("ollama: context limit reached; raise context_tokens")
    return _checked(
        LlmResult(
            result["message"]["content"], prompt_tokens, result.get("eval_count", 0)
        )
    )


def call_llama_server(
    model: str, messages: list[dict[str, str]], effort: str
) -> LlmResult:
    result = _post_json(
        LLAMA_SERVER_URL,
        {
            "model": model,
            "messages": messages,
            "temperature": TEMPERATURE,
            "max_tokens": MAX_OUTPUT_TOKENS,
            "chat_template_kwargs": {"reasoning_effort": effort},
        },
    )
    choice = result["choices"][0]
    if choice.get("finish_reason") == "length":
        raise LlmError("llama-server: output cap reached before an answer")
    usage = result.get("usage", {})
    return _checked(
        LlmResult(
            choice["message"].get("content") or "",
            usage.get("prompt_tokens", 0),
            usage.get("completion_tokens", 0),
        )
    )


def call_codex(model: str, messages: list[dict[str, str]], effort: str) -> LlmResult:
    """Run Codex read-only in an empty temp dir, so it sees only the prompt (blind review)."""
    codex = shutil.which("codex")
    if codex is None:
        raise LlmError("codex CLI not found")
    prompt = "\n\n".join(f"[{m['role'].upper()}]\n{m['content']}" for m in messages)
    with tempfile.TemporaryDirectory() as workdir:
        last_message = Path(workdir) / "last.md"
        completed = subprocess.run(
            [
                codex,
                "exec",
                "--model",
                model,
                "--config",
                f'model_reasoning_effort="{effort}"',
                "--sandbox",
                "read-only",
                "--ephemeral",
                "--skip-git-repo-check",
                "--cd",
                workdir,
                "--output-last-message",
                str(last_message),
                "-",
            ],
            input=prompt,
            capture_output=True,
            text=True,
            timeout=TIMEOUT_SECONDS,
        )
        log = completed.stdout + completed.stderr
        if CODEX_USAGE_LIMIT_MARKER in log.lower():
            raise QuotaExhausted(_last_line_with(log, CODEX_USAGE_LIMIT_MARKER))
        text = last_message.read_text(encoding="utf-8") if last_message.exists() else ""
    return _checked(LlmResult(text, 0, _codex_tokens(log)))


def call(reviewer: Reviewer, messages: list[dict[str, str]]) -> LlmResult:
    if reviewer.backend == "codex":
        return call_codex(reviewer.model, messages, reviewer.effort)
    if reviewer.backend == "llama-server":
        return call_llama_server(reviewer.model, messages, reviewer.effort)
    if reviewer.backend == "ollama":
        return call_ollama(reviewer.model, messages)
    raise LlmError(f"unknown backend {reviewer.backend}")


def _checked(result: LlmResult) -> LlmResult:
    if not result.text.strip():
        raise LlmError(
            f"empty answer ({result.output_tokens} output tokens); check the chat template"
        )
    return result


def _codex_tokens(log: str) -> int:
    """Codex prints 'tokens used' followed by the total; 0 if absent."""
    match = re.search(r"tokens used\s*\n?\s*([\d,]+)", log)
    return int(match.group(1).replace(",", "")) if match else 0


def _last_line_with(log: str, marker: str) -> str:
    lines = [line for line in log.splitlines() if marker in line.lower()]
    return lines[-1].strip() if lines else marker
