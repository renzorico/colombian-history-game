#!/usr/bin/env python3
"""Deterministic source check for every claim citation: fetch, match quote, archive.

For each claim citation:
  1. fetch the source URL (cached in .cache/sources/, gitignored)
  2. check that the quote appears verbatim (ignoring case, typography, whitespace)
With --archive, also saves each source on the Wayback Machine and writes `archive_url`.

Writes ops/reports/source-checks/<date>.md. Exit code 1 if any quote is missing or a
source cannot be read.

Usage:  uv run ops/bin/check-sources.py [--archive] [--refresh] [--claims ID ...]
"""
from __future__ import annotations

import argparse
import datetime as dt
import sys
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from lib import content, sources  # noqa: E402


@dataclass
class CitationResult:
    claim_id: str
    source_id: str
    locator: str
    status: str  # found | missing | unreadable | no-url
    detail: str = ""


def check_citation(claim_id: str, citation: dict, refresh: bool) -> CitationResult:
    source_id = citation["source_id"]
    source = content.load(content.source_path(source_id))
    url = source.get("url")
    if not url:
        return CitationResult(
            claim_id,
            source_id,
            citation["locator"],
            "no-url",
            "offline source: check by hand",
        )
    try:
        text = sources.cached_text(source_id, url, content.CACHE_DIR, refresh)
    except sources.SourceError as error:
        return CitationResult(
            claim_id, source_id, citation["locator"], "unreadable", str(error)
        )
    match = sources.find_quote(citation["quote"], text)
    return CitationResult(
        claim_id, source_id, citation["locator"], "found" if match.found else "missing"
    )


def archive_sources(source_ids: set[str]) -> list[str]:
    lines = []
    for source_id in sorted(source_ids):
        path = content.source_path(source_id)
        source = content.load(path)
        if source.get("archive_url") or not source.get("url"):
            continue
        try:
            source["archive_url"] = sources.archive(source["url"])
            content.save(path, source)
            lines.append(f"- `{source_id}` archived: {source['archive_url']}")
        except (sources.SourceError, OSError) as error:
            lines.append(f"- `{source_id}` NOT archived: {error}")
    return lines


def write_report(results: list[CitationResult], archive_lines: list[str]) -> Path:
    today = dt.date.today().isoformat()
    path = content.REPORTS_DIR / "source-checks" / f"{today}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    rows = "\n".join(
        f"| `{r.claim_id}` | `{r.source_id}` | {r.locator} | {r.status} | {r.detail} |"
        for r in results
    )
    body = (
        f"# Source check {today}\n\nDeterministic: no LLM. Tool: `ops/bin/check-sources.py`.\n\n"
        f"| Claim | Source | Locator | Quote | Detail |\n|---|---|---|---|---|\n{rows}\n"
    )
    if archive_lines:
        body += "\n## Archive\n\n" + "\n".join(archive_lines) + "\n"
    path.write_text(body, encoding="utf-8")
    return path


def main() -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument(
        "--archive", action="store_true", help="save sources on the Wayback Machine"
    )
    parser.add_argument(
        "--refresh", action="store_true", help="refetch instead of using the cache"
    )
    parser.add_argument("--claims", nargs="*", help="claim ids; default all")
    args = parser.parse_args()

    results: list[CitationResult] = []
    cited: set[str] = set()
    for path in content.claim_paths():
        claim = content.load(path)
        if args.claims and claim["id"] not in args.claims:
            continue
        for citation in claim["sources"]:
            cited.add(citation["source_id"])
            results.append(check_citation(claim["id"], citation, args.refresh))

    archive_lines = archive_sources(cited) if args.archive else []
    report = write_report(results, archive_lines)

    problems = [r for r in results if r.status in ("missing", "unreadable")]
    for result in results:
        print(
            f"{result.status:10} {result.claim_id} <- {result.source_id} ({result.locator}) {result.detail}"
        )
    for line in archive_lines:
        print(line)
    print(
        f"{len(results)} citations, {len(problems)} problems. Report: {report.relative_to(content.ROOT)}"
    )
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
