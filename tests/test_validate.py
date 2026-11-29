"""Tests for ops/bin/validate.py: each ADR 0003 rule must reject the case it exists for."""

from __future__ import annotations

import copy
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[1]
VALIDATOR = REPO / "ops" / "bin" / "validate.py"
CLAIM_ID = "c-10-test-claim"
REPORT_PATH = "ops/reports/test-review.md"

BASE_SOURCE = {
    "id": "s-test-law",
    "tier": "T1-primary",
    "kind": "law",
    "title": "Test law",
    "year": 2017,
    "publisher": "Congreso",
    "language": "es",
    "added": "2026-11-29",
}
BASE_CLAIM = {
    "id": CLAIM_ID,
    "era": 10,
    "text_es": "Una afirmación de prueba suficientemente larga para el esquema.",
    "type": "fact",
    "date": {"precision": "year", "start_year": 2017, "display_es": "2017"},
    "place": {"name_es": "Colombia", "region": "nacional"},
    "threads": ["poder"],
    "sources": [
        {
            "source_id": "s-test-law",
            "locator": "Art. 1",
            "quote": "texto citado exacto",
            "supports": "direct",
        }
    ],
    "contested": False,
    "status": "sourced",
    "author": {"tool": "claude-code", "model": "claude-opus-5-5", "date": "2026-11-29"},
    "review_log": [],
}


def review(
    role: str, tool: str, outcome: str = "pass", provisional: bool = False
) -> dict:
    return {
        "date": "2026-11-29",
        "role": role,
        "tool": tool,
        "model": "test-model",
        "outcome": outcome,
        "provisional": provisional,
        "report": "manual" if tool == "human" else REPORT_PATH,
    }


def run_validator(
    tmp_path: Path,
    claim: dict,
    sources: list[dict] | None = None,
    file_stem: str | None = None,
) -> subprocess.CompletedProcess:
    shutil.copytree(REPO / "schemas", tmp_path / "schemas")
    shutil.copytree(REPO / "ops" / "tooling", tmp_path / "ops" / "tooling")
    (tmp_path / "ops" / "reports").mkdir(parents=True)
    (tmp_path / REPORT_PATH).write_text("report", encoding="utf-8")

    sources_dir = tmp_path / "content" / "sources"
    sources_dir.mkdir(parents=True)
    for source in sources or [BASE_SOURCE]:
        (sources_dir / f"{source['id']}.yml").write_text(
            yaml.safe_dump(source), encoding="utf-8"
        )

    claims_dir = tmp_path / "content" / "claims" / f"era-{claim['era']:02d}"
    claims_dir.mkdir(parents=True)
    (claims_dir / f"{file_stem or claim['id']}.yml").write_text(
        yaml.safe_dump(claim, allow_unicode=True), encoding="utf-8"
    )

    return subprocess.run(
        [sys.executable, str(VALIDATOR)],
        env={**os.environ, "EXPEDICION_ROOT": str(tmp_path)},
        capture_output=True,
        text=True,
    )


def make_claim(**changes) -> dict:
    claim = copy.deepcopy(BASE_CLAIM)
    claim.update(changes)
    return claim


def test_valid_sourced_claim_passes(tmp_path: Path) -> None:
    result = run_validator(tmp_path, make_claim())
    assert result.returncode == 0, result.stdout


def test_verified_by_other_vendor_passes(tmp_path: Path) -> None:
    claim = make_claim(status="verified", review_log=[review("verificador", "codex")])
    result = run_validator(tmp_path, claim)
    assert result.returncode == 0, result.stdout


@pytest.mark.parametrize(
    ("claim", "expected"),
    [
        (
            make_claim(status="verified"),
            "needs a non-provisional pass by 'verificador'",
        ),
        (
            make_claim(status="verified", review_log=[review("verificador", "claude")]),
            "not independent",
        ),
        (
            make_claim(
                status="verified",
                review_log=[review("verificador", "gpt-oss-20b", provisional=True)],
            ),
            "needs a non-provisional pass",
        ),
        (
            make_claim(
                status="verified",
                review_log=[
                    review("verificador", "codex"),
                    review("verificador", "codex", "fail"),
                ],
            ),
            "needs a non-provisional pass",
        ),
        (
            make_claim(
                status="human_reviewed",
                review_log=[
                    review("verificador", "codex"),
                    review("neutralidad", "codex"),
                    review("editor", "codex"),
                ],
            ),
            "must be done by a human",
        ),
        (
            make_claim(
                status="verified", review_log=[review("verificador", "unknown-tool")]
            ),
            "not in vendors.yml",
        ),
        (make_claim(contested=True, perspectives_id="p-test"), "schema"),
        (
            make_claim(
                sources=[{**BASE_CLAIM["sources"][0], "source_id": "s-missing"}]
            ),
            "unknown source",
        ),
    ],
)
def test_rule_violations_fail(tmp_path: Path, claim: dict, expected: str) -> None:
    result = run_validator(tmp_path, claim)
    assert result.returncode == 1
    assert expected in result.stdout, result.stdout


def test_id_must_match_file_name(tmp_path: Path) -> None:
    result = run_validator(tmp_path, make_claim(), file_stem="c-10-other-name")
    assert result.returncode == 1
    assert "does not match file name" in result.stdout


def test_t3_only_claim_fails(tmp_path: Path) -> None:
    press = {
        **BASE_SOURCE,
        "id": "s-test-press",
        "tier": "T3-press",
        "kind": "press_article",
    }
    claim = make_claim(
        sources=[{**BASE_CLAIM["sources"][0], "source_id": "s-test-press"}]
    )
    result = run_validator(tmp_path, claim, sources=[press])
    assert result.returncode == 1
    assert "T3 press alone" in result.stdout


def test_contested_claim_needs_two_publishers(tmp_path: Path) -> None:
    second = {**BASE_SOURCE, "id": "s-test-law-2"}
    citation = BASE_CLAIM["sources"][0]
    claim = make_claim(
        contested=True,
        perspectives_id="p-test",
        sources=[citation, {**citation, "source_id": "s-test-law-2"}],
    )
    result = run_validator(tmp_path, claim, sources=[BASE_SOURCE, second])
    assert result.returncode == 1
    assert "2 different publishers" in result.stdout
