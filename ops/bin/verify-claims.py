#!/usr/bin/env python3
"""Blind, cross-vendor verification of claims (ADR 0003, role: verificador).

For each claim at status `sourced` (or the ids given):
  1. refuse if the reviewer's vendor equals the author's vendor
  2. deterministic gate: every quote must be found in its fetched source; else skip, no LLM call
  3. send the reviewer only the claim + source excerpts (no author notes) with ops/prompts/verify-claim.md
  4. write a report to ops/reports/verify/, append a review_log entry, and move the claim to
     `verified` only on a non-provisional pass

Reviewers (ops/lib/llm.py): codex (default, OpenAI quota), gpt-oss (local, provisional),
qwen3 (local, provisional). `auto` tries codex and falls back to gpt-oss if the quota is out.

Usage:  uv run ops/bin/verify-claims.py [--reviewer auto|codex|gpt-oss|qwen3] [--claims ID ...]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import urllib.error
from pathlib import Path

from ruamel.yaml.comments import CommentedMap, CommentedSeq

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib import content, llm, sources  # noqa: E402

ROLE = "verificador"
PROMPT_FILE = content.ROOT / "ops" / "prompts" / "verify-claim.md"
REPORT_DIR = content.REPORTS_DIR / "verify"
OUTCOMES = {"pass", "fail", "flag"}
AUTO_CHAIN = ["codex", "gpt-oss"]


class VerdictError(ValueError):
    """The reviewer's answer is not the JSON the rubric asks for."""


def build_input(claim: CommentedMap) -> tuple[str | None, str]:
    """Return (problem, blind input). Problem is set when a quote is not in its source."""
    blocks = []
    for citation in claim["sources"]:
        source = content.load(content.source_path(citation["source_id"]))
        if not source.get("url"):
            return f"{citation['source_id']} has no URL; verify by hand", ""
        try:
            text = sources.cached_text(
                citation["source_id"], source["url"], content.CACHE_DIR
            )
        except sources.SourceError as error:
            return f"{citation['source_id']} unreadable: {error}", ""
        match = sources.find_quote(citation["quote"], text)
        if not match.found:
            return (
                f"quote not found in {citation['source_id']} ({citation['locator']})",
                "",
            )
        blocks.append(
            f"SOURCE: {source['title']} ({source['publisher']}, {source['year']}; tier {source['tier']})\n"
            f"LOCATOR: {citation['locator']}\n"
            f"QUOTE CITED: {citation['quote']}\n"
            f"EXCERPT AROUND THE QUOTE (fetched automatically, lowercased):\n{match.excerpt}"
        )
    date = claim["date"]
    header = (
        f"CLAIM: {claim['text_es']}\n"
        f"TYPE: {claim['type']}\n"
        f"DATE: {date['display_es']} (precision {date['precision']}, year {date['start_year']}"
        f"{', iso ' + date['iso'] if date.get('iso') else ''})\n"
        f"PLACE: {claim['place']['name_es']} (region {claim['place']['region']})\n"
    )
    return None, header + "\n\n".join(blocks)


def parse_verdict(text: str) -> dict:
    match = re.search(r"\{.*\}", text, re.S)
    if not match:
        raise VerdictError("no JSON object in the answer")
    verdict = json.loads(match.group(0))
    if verdict.get("outcome") not in OUTCOMES:
        raise VerdictError(f"invalid outcome {verdict.get('outcome')!r}")
    return verdict


def run_reviewer(
    name: str, messages: list[dict[str, str]]
) -> tuple[llm.Reviewer, llm.LlmResult]:
    chain = AUTO_CHAIN if name == "auto" else [name]
    last_error: Exception | None = None
    for candidate in chain:
        reviewer = llm.REVIEWERS[candidate]
        try:
            return reviewer, llm.call(reviewer, messages)
        except (llm.QuotaExhausted, urllib.error.URLError) as error:
            print(f"  {candidate} unavailable: {error}", file=sys.stderr)
            last_error = error
    raise llm.LlmError(
        f"no reviewer available ({last_error}); queue for the next quota window"
    )


def write_report(
    claim_id: str, reviewer: llm.Reviewer, result: llm.LlmResult, verdict: dict
) -> Path:
    today = dt.date.today().isoformat()
    path = REPORT_DIR / f"{today}-{claim_id}-{reviewer.tool}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    # The input excerpts are not stored: sources may be copyrighted and the repo is public.
    path.write_text(
        f"# Verification: `{claim_id}`\n\n"
        f"- Date: {today}\n- Role: {ROLE}\n- Reviewer: {reviewer.tool} / {reviewer.model} / effort {reviewer.effort}\n"
        f"- Provisional: {str(reviewer.provisional).lower()}\n"
        f"- Tokens: {result.prompt_tokens} in, {result.output_tokens} out\n"
        f"- Rubric: `ops/prompts/verify-claim.md`\n\n"
        f"## Verdict\n\n```json\n{json.dumps(verdict, ensure_ascii=False, indent=2)}\n```\n",
        encoding="utf-8",
    )
    return path


def record(
    path: Path, claim: CommentedMap, reviewer: llm.Reviewer, verdict: dict, report: Path
) -> None:
    entry = CommentedMap(
        date=dt.date.today().isoformat(),
        role=ROLE,
        tool=reviewer.tool,
        model=reviewer.model,
        outcome=verdict["outcome"],
        provisional=reviewer.provisional,
        report=str(report.relative_to(content.ROOT)),
        notes=str(verdict.get("notes", ""))[:500],
    )
    log = claim["review_log"]
    if not log:  # an empty flow-style `[]` would dump the new entry inline
        log = CommentedSeq()
        claim["review_log"] = log
    log.append(entry)
    if (
        verdict["outcome"] == "pass"
        and not reviewer.provisional
        and claim["status"] == "sourced"
    ):
        claim["status"] = "verified"
    content.save(path, claim)


def verify(path: Path, reviewer_name: str, vendors: dict[str, str]) -> str:
    claim = content.load(path)
    author_vendor = vendors[claim["author"]["tool"]]
    candidates = AUTO_CHAIN if reviewer_name == "auto" else [reviewer_name]
    if any(vendors[llm.REVIEWERS[c].tool] == author_vendor for c in candidates):
        return f"skipped: reviewer vendor equals author vendor ({author_vendor})"

    problem, blind_input = build_input(claim)
    if problem:
        return f"skipped (deterministic gate): {problem}"

    messages = [
        {"role": "system", "content": PROMPT_FILE.read_text(encoding="utf-8")},
        {"role": "user", "content": blind_input},
    ]
    reviewer, result = run_reviewer(reviewer_name, messages)
    verdict = parse_verdict(result.text)
    report = write_report(claim["id"], reviewer, result, verdict)
    record(path, claim, reviewer, verdict, report)
    provisional = " (provisional)" if reviewer.provisional else ""
    return f"{verdict['outcome']}{provisional} by {reviewer.model}; status now {claim['status']}"


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--reviewer", choices=["auto", *llm.REVIEWERS], default="auto")
    parser.add_argument(
        "--claims", nargs="*", help="claim ids; default all at status 'sourced'"
    )
    args = parser.parse_args()

    vendors = content.vendors()
    failures = 0
    for path in content.claim_paths():
        claim = content.load(path)
        selected = (
            claim["id"] in args.claims if args.claims else claim["status"] == "sourced"
        )
        if not selected:
            continue
        try:
            outcome = verify(path, args.reviewer, vendors)
        except (llm.LlmError, VerdictError, json.JSONDecodeError) as error:
            outcome = f"error: {error}"
            failures += 1
        print(f"{claim['id']}: {outcome}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
