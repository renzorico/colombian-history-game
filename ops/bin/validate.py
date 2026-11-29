#!/usr/bin/env python3
"""Validate all content against the schemas and the review rules of ADR 0003.

Checks, per file:
  - JSON Schema (schemas/claim.schema.json, schemas/source.schema.json)
  - id equals file name; claim folder and id prefix match its era
  - every cited source exists
  - status gates: the review_log must justify the claim's status, with the
    verifier from a different vendor than the author, and no provisional passes
  - contested claims cite sources from at least 2 different publishers
  - every review entry points to an existing report

Usage:  uv run ops/bin/validate.py      (exit code 1 on any error)
"""
from __future__ import annotations

import os
import sys
from collections.abc import Iterator
from dataclasses import dataclass, field
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator, FormatChecker

# EXPEDICION_ROOT lets tests point the validator at a temporary copy of the repo.
ROOT = Path(
    os.environ.get("EXPEDICION_ROOT", Path(__file__).resolve().parents[2])
).resolve()
CLAIMS_DIR = ROOT / "content" / "claims"
SOURCES_DIR = ROOT / "content" / "sources"
SCHEMAS_DIR = ROOT / "schemas"
VENDORS_FILE = ROOT / "ops" / "tooling" / "vendors.yml"
HUMAN_REPORT = "manual"

STATUS_ORDER = [
    "draft",
    "sourced",
    "verified",
    "neutrality_checked",
    "human_reviewed",
    "published",
]
# Which review role must have passed to reach each status (ADR 0003).
REQUIRED_ROLE_FOR_STATUS = {
    "verified": "verificador",
    "neutrality_checked": "neutralidad",
    "human_reviewed": "editor",
}
NON_SUFFICIENT_TIERS = {"T3-press"}
MIN_PUBLISHERS_FOR_CONTESTED = 2


@dataclass
class Report:
    errors: list[str] = field(default_factory=list)

    def add(self, path: Path, message: str) -> None:
        self.errors.append(f"{path.relative_to(ROOT)}: {message}")


class StringDateLoader(yaml.SafeLoader):
    """SafeLoader that keeps dates as strings, so they validate as JSON Schema 'date' strings."""


StringDateLoader.yaml_implicit_resolvers = {
    key: [
        (tag, regexp)
        for tag, regexp in resolvers
        if tag != "tag:yaml.org,2002:timestamp"
    ]
    for key, resolvers in yaml.SafeLoader.yaml_implicit_resolvers.items()
}


def load_yaml(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return yaml.load(handle, Loader=StringDateLoader) or {}


def load_validator(schema_name: str) -> Draft202012Validator:
    schema = yaml.safe_load((SCHEMAS_DIR / schema_name).read_text(encoding="utf-8"))
    return Draft202012Validator(schema, format_checker=FormatChecker())


def yaml_files(directory: Path) -> Iterator[Path]:
    return iter(sorted(directory.rglob("*.yml"))) if directory.exists() else iter(())


def check_schema(
    path: Path, data: dict, validator: Draft202012Validator, report: Report
) -> bool:
    errors = sorted(validator.iter_errors(data), key=lambda error: list(error.path))
    for error in errors:
        location = "/".join(str(part) for part in error.path) or "(root)"
        report.add(path, f"schema: {location}: {error.message}")
    return not errors


def check_sources(report: Report) -> dict[str, dict]:
    validator = load_validator("source.schema.json")
    sources: dict[str, dict] = {}
    for path in yaml_files(SOURCES_DIR):
        data = load_yaml(path)
        if not check_schema(path, data, validator, report):
            continue
        if data["id"] != path.stem:
            report.add(path, f"id '{data['id']}' does not match file name")
        sources[data["id"]] = data
    return sources


def required_roles(status: str) -> list[str]:
    reached = STATUS_ORDER[: STATUS_ORDER.index(status) + 1]
    return [
        REQUIRED_ROLE_FOR_STATUS[step]
        for step in reached
        if step in REQUIRED_ROLE_FOR_STATUS
    ]


def last_decisive_entry(review_log: list[dict], role: str) -> dict | None:
    """The latest non-provisional entry for a role decides; provisional ones never count."""
    decisive = [
        entry
        for entry in review_log
        if entry["role"] == role and not entry["provisional"]
    ]
    return decisive[-1] if decisive else None


def check_review_gates(
    path: Path, claim: dict, vendors: dict[str, str], report: Report
) -> None:
    author_vendor = vendors.get(claim["author"]["tool"])
    if author_vendor is None:
        report.add(
            path,
            f"author tool '{claim['author']['tool']}' is not in {VENDORS_FILE.name}",
        )
        return

    for entry in claim["review_log"]:
        if entry["tool"] not in vendors:
            report.add(
                path, f"review tool '{entry['tool']}' is not in {VENDORS_FILE.name}"
            )
        if entry["report"] != HUMAN_REPORT and not (ROOT / entry["report"]).exists():
            report.add(path, f"review report not found: {entry['report']}")

    for role in required_roles(claim["status"]):
        entry = last_decisive_entry(claim["review_log"], role)
        if entry is None or entry["outcome"] != "pass":
            report.add(
                path,
                f"status '{claim['status']}' needs a non-provisional pass by '{role}'",
            )
            continue
        reviewer_vendor = vendors.get(entry["tool"])
        if role == "editor":
            if reviewer_vendor != "human":
                report.add(path, "editor review must be done by a human")
        elif reviewer_vendor == author_vendor:
            report.add(
                path,
                f"'{role}' review by the author's own vendor ({author_vendor}) is not independent",
            )


def check_claim_sources(
    path: Path, claim: dict, sources: dict[str, dict], report: Report
) -> None:
    cited = []
    for citation in claim["sources"]:
        source = sources.get(citation["source_id"])
        if source is None:
            report.add(path, f"unknown source '{citation['source_id']}'")
        else:
            cited.append(source)

    if (
        claim["status"] != "draft"
        and cited
        and all(s["tier"] in NON_SUFFICIENT_TIERS for s in cited)
    ):
        report.add(
            path, "needs at least one T1 or T2 source; T3 press alone is not enough"
        )

    if claim["contested"]:
        publishers = {source["publisher"] for source in cited}
        if len(publishers) < MIN_PUBLISHERS_FOR_CONTESTED:
            report.add(
                path,
                "contested claim needs sources from at least 2 different publishers",
            )


def check_claims(
    sources: dict[str, dict], vendors: dict[str, str], report: Report
) -> int:
    validator = load_validator("claim.schema.json")
    count = 0
    for path in yaml_files(CLAIMS_DIR):
        count += 1
        claim = load_yaml(path)
        if not check_schema(path, claim, validator, report):
            continue
        era_prefix = f"{claim['era']:02d}"
        if claim["id"] != path.stem:
            report.add(path, f"id '{claim['id']}' does not match file name")
        if not claim["id"].startswith(f"c-{era_prefix}-"):
            report.add(
                path, f"id must start with 'c-{era_prefix}-' for era {claim['era']}"
            )
        if path.parent.name != f"era-{era_prefix}":
            report.add(
                path,
                f"claim of era {claim['era']} must live in content/claims/era-{era_prefix}/",
            )
        check_claim_sources(path, claim, sources, report)
        check_review_gates(path, claim, vendors, report)
    return count


def main() -> int:
    report = Report()
    vendors = load_yaml(VENDORS_FILE)
    sources = check_sources(report)
    claim_count = check_claims(sources, vendors, report)

    for error in report.errors:
        print(f"ERROR {error}")
    print(f"{claim_count} claims, {len(sources)} sources, {len(report.errors)} errors")
    return 1 if report.errors else 0


if __name__ == "__main__":
    sys.exit(main())
