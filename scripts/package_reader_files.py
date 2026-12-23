#!/usr/bin/env python3
"""Publish an edition's Markdown sources next to its built HTML book.

Readers can hand these files to an AI in two ways (see src/ai-tutor.md):

* rust-book-src.zip: the whole edition, for AIs that accept uploads;
* md/: the same files at stable URLs, for AIs that can open links. The AI
  tutor button (assets/mdbook/tutor.js) puts these URLs into its prompts.
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from edition_config import EDITION_CODES


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
REQUIRED = ("GUIDE.md", "PROGRESS.md", "ANALOGIES.md", "SUMMARY.md")


def package(source: Path, book: Path) -> int:
    """Write the archive and the Markdown tree, and return the file count."""
    files = sorted(source.rglob("*.md"))
    names = {file.relative_to(source).as_posix() for file in files}
    missing = [name for name in REQUIRED if name not in names]
    if missing:
        raise FileNotFoundError(f"Missing in {source}: {', '.join(missing)}")

    markdown = book / "md"
    if markdown.exists():
        shutil.rmtree(markdown)
    with ZipFile(book / "rust-book-src.zip", "w", ZIP_DEFLATED) as archive:
        for file in files:
            relative = file.relative_to(source)
            archive.write(file, relative.as_posix())
            target = markdown / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(file, target)
    return len(files)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition", choices=EDITION_CODES)
    parser.add_argument(
        "--book",
        type=Path,
        help="the built HTML book (default: <edition>/book)",
    )
    args = parser.parse_args()
    edition = REPOSITORY_ROOT / args.edition
    count = package(edition / "src", args.book or edition / "book")
    print(f"Packaged {count} Markdown files for {args.edition}")


if __name__ == "__main__":
    main()
