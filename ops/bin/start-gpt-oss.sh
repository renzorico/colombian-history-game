#!/usr/bin/env bash
# Serve gpt-oss-20b locally with llama.cpp (OpenAI-compatible API on 127.0.0.1:8081).
# Ollama cannot run this GGUF correctly (empty answers; see BITACORA 2026-11-29),
# so llama.cpp, which the file was built for, serves it instead.
# Set GPT_OSS_GGUF to the model file; default is the blob Ollama downloaded from Hugging Face.
set -euo pipefail

DEFAULT_GGUF="$HOME/.ollama/models/blobs/sha256-27cd6c432c7672cb812a92f611cf3ba7bbc35928262bb1e1253ff4ee6ae35901"
GGUF="${GPT_OSS_GGUF:-$DEFAULT_GGUF}"
PORT="${GPT_OSS_PORT:-8081}"
CONTEXT_TOKENS="${GPT_OSS_CTX:-32768}"

[[ -f "$GGUF" ]] || { echo "model file not found: $GGUF (set GPT_OSS_GGUF)" >&2; exit 1; }
command -v llama-server >/dev/null || { echo "llama-server missing: brew install llama.cpp" >&2; exit 1; }

# Free memory first: a loaded Ollama model plus gpt-oss does not fit in 24 GB.
ollama stop qwen3:14b 2>/dev/null || true

exec llama-server -m "$GGUF" --jinja -c "$CONTEXT_TOKENS" -ngl 99 \
  --host 127.0.0.1 --port "$PORT" --alias gpt-oss-20b
