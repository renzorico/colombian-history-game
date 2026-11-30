"""Read and update content YAML without losing comments or formatting (ruamel round-trip)."""

from __future__ import annotations

from pathlib import Path

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap

ROOT = Path(__file__).resolve().parents[2]
CLAIMS_DIR = ROOT / "content" / "claims"
SOURCES_DIR = ROOT / "content" / "sources"
CACHE_DIR = ROOT / ".cache" / "sources"
REPORTS_DIR = ROOT / "ops" / "reports"
VENDORS_FILE = ROOT / "ops" / "tooling" / "vendors.yml"


def _yaml() -> YAML:
    yaml = YAML()
    yaml.preserve_quotes = True
    yaml.width = 4096  # never wrap: keeps diffs one line per field
    yaml.indent(mapping=2, sequence=4, offset=2)
    return yaml


def load(path: Path) -> CommentedMap:
    with path.open(encoding="utf-8") as handle:
        return _yaml().load(handle)


def save(path: Path, data: CommentedMap) -> None:
    with path.open("w", encoding="utf-8") as handle:
        _yaml().dump(data, handle)


def claim_paths() -> list[Path]:
    return sorted(CLAIMS_DIR.rglob("*.yml"))


def source_path(source_id: str) -> Path:
    return SOURCES_DIR / f"{source_id}.yml"


def vendors() -> dict[str, str]:
    return dict(load(VENDORS_FILE))
