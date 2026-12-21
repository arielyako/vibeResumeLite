#!/usr/bin/env python3
"""Inline the app's local stylesheets and classic scripts into one HTML file."""

import argparse
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT / "vibeResumeLite.html"

STYLESHEET_PATTERN = re.compile(
    r'<link\b(?=[^>]*\brel=["\']stylesheet["\'])'
    r'(?=[^>]*\bhref=["\']([^"\']+)["\'])[^>]*>',
    re.IGNORECASE,
)
SCRIPT_PATTERN = re.compile(
    r'<script\b(?=[^>]*\bsrc=["\']([^"\']+)["\'])[^>]*>\s*</script\s*>',
    re.IGNORECASE,
)


def local_asset_path(source: str) -> Path | None:
    if re.match(r"^(?:[a-z][a-z0-9+.-]*:|//|#)", source, re.IGNORECASE):
        return None
    return (ROOT / source).resolve()


def read_local_asset(source: str) -> str | None:
    path = local_asset_path(source)
    if path is None:
        return None
    if not path.is_relative_to(ROOT):
        raise ValueError(f"Local asset escapes project directory: {source}")
    if not path.is_file():
        raise FileNotFoundError(f"Local asset does not exist: {source}")
    return path.read_text(encoding="utf-8")


def build_html() -> str:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    def inline_stylesheet(match: re.Match[str]) -> str:
        source = match.group(1)
        css = read_local_asset(source)
        if css is None:
            return match.group(0)
        return f"<style>\n{css}\n</style>"

    def inline_script(match: re.Match[str]) -> str:
        source = match.group(1)
        script = read_local_asset(source)
        if script is None:
            return match.group(0)
        # Prevent source text from terminating the containing HTML script element.
        script = re.sub(r"</script", r"<\\/script", script, flags=re.IGNORECASE)
        return f"<script>\n{script}\n</script>"

    html = STYLESHEET_PATTERN.sub(inline_stylesheet, html)
    html = SCRIPT_PATTERN.sub(inline_script, html)
    return html


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help=f"output HTML path (default: {DEFAULT_OUTPUT.name})",
    )
    args = parser.parse_args()

    output = args.output.resolve()
    output.write_text(build_html(), encoding="utf-8")
    print(f"Built {output}")


if __name__ == "__main__":
    main()
