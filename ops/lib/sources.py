"""Deterministic source checks: fetch text, match quotes, archive on the Wayback Machine.

No LLM here (MASTERPLAN §6.5 rule 1): code checks what code can check.
Fetched text is cached in .cache/sources/ (gitignored): sources may be copyrighted,
so their full text never goes into the public repo.
"""

from __future__ import annotations

import json
import re
import unicodedata
import urllib.parse
import urllib.request
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path

USER_AGENT = "expedicion-source-checker/0.1"
FETCH_TIMEOUT_SECONDS = 30
ARCHIVE_TIMEOUT_SECONDS = 120
EXCERPT_CONTEXT_CHARS = 1200
WAYBACK_AVAILABLE_API = "https://archive.org/wayback/available?url="
WAYBACK_SAVE = "https://web.archive.org/save/"
SUPPORTED_TYPES = ("text/html", "text/plain", "application/xhtml+xml")
SKIPPED_TAGS = {"script", "style", "noscript", "head"}
TYPOGRAPHIC_REPLACEMENTS = {
    "‘": "'",
    "’": "'",
    "“": '"',
    "”": '"',
    "«": '"',
    "»": '"',
    "–": "-",
    "—": "-",
    "­": "",
    " ": " ",
}


class SourceError(RuntimeError):
    """The source could not be fetched or read."""


@dataclass(frozen=True)
class QuoteMatch:
    found: bool
    excerpt: str  # normalized text around the match, empty if not found


class _TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list) -> None:
        if tag in SKIPPED_TAGS:
            self._skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag in SKIPPED_TAGS and self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if not self._skip_depth:
            self.parts.append(data)


def html_to_text(html: str) -> str:
    extractor = _TextExtractor()
    extractor.feed(html)
    return " ".join(extractor.parts)


def normalize(text: str) -> str:
    """Make quote matching robust to typography, case and whitespace, not to wording."""
    text = unicodedata.normalize("NFKC", text)
    for original, replacement in TYPOGRAPHIC_REPLACEMENTS.items():
        text = text.replace(original, replacement)
    return re.sub(r"\s+", " ", text).strip().casefold()


def _charset(content_type: str, raw: bytes) -> str:
    match = re.search(r"charset=([\w-]+)", content_type, re.I)
    if match:
        return match.group(1)
    meta = re.search(rb"<meta[^>]+charset=[\"']?([\w-]+)", raw[:4096], re.I)
    return meta.group(1).decode("ascii") if meta else "utf-8"


def fetch_text(url: str) -> str:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=FETCH_TIMEOUT_SECONDS) as response:
            content_type = response.headers.get("Content-Type", "")
            raw = response.read()
    except OSError as error:
        raise SourceError(f"fetch failed: {error}") from error
    if not content_type.startswith(SUPPORTED_TYPES):
        raise SourceError(
            f"unsupported content type '{content_type}' (PDF support pending)"
        )
    decoded = raw.decode(_charset(content_type, raw), errors="replace")
    return html_to_text(decoded) if "html" in content_type else decoded


def cached_text(
    source_id: str, url: str, cache_dir: Path, refresh: bool = False
) -> str:
    cache_file = cache_dir / f"{source_id}.txt"
    if cache_file.exists() and not refresh:
        return cache_file.read_text(encoding="utf-8")
    text = normalize(fetch_text(url))
    cache_dir.mkdir(parents=True, exist_ok=True)
    cache_file.write_text(text, encoding="utf-8")
    return text


def find_quote(quote: str, normalized_text: str) -> QuoteMatch:
    needle = normalize(quote)
    position = normalized_text.find(needle)
    if position < 0:
        return QuoteMatch(False, "")
    start = max(0, position - EXCERPT_CONTEXT_CHARS)
    end = min(len(normalized_text), position + len(needle) + EXCERPT_CONTEXT_CHARS)
    return QuoteMatch(True, normalized_text[start:end])


def wayback_existing(url: str) -> str | None:
    request = urllib.request.Request(
        WAYBACK_AVAILABLE_API + urllib.parse.quote(url, safe=""),
        headers={"User-Agent": USER_AGENT},
    )
    with urllib.request.urlopen(request, timeout=FETCH_TIMEOUT_SECONDS) as response:
        snapshot = json.load(response).get("archived_snapshots", {}).get("closest", {})
    return snapshot.get("url") if snapshot.get("available") else None


def wayback_save(url: str) -> str:
    """Ask the Wayback Machine to archive the URL; returns the snapshot URL."""
    request = urllib.request.Request(
        WAYBACK_SAVE + url, headers={"User-Agent": USER_AGENT}
    )
    try:
        with urllib.request.urlopen(
            request, timeout=ARCHIVE_TIMEOUT_SECONDS
        ) as response:
            final_url = response.geturl()
            location = response.headers.get("Content-Location")
    except OSError as error:
        raise SourceError(f"wayback save failed: {error}") from error
    if location:
        return urllib.parse.urljoin("https://web.archive.org", location)
    if "/web/" in final_url:
        return final_url
    raise SourceError("wayback save returned no snapshot URL")


def archive(url: str) -> str:
    snapshot = wayback_existing(url) or wayback_save(url)
    return re.sub(r"^http://web\.archive\.org", "https://web.archive.org", snapshot)
