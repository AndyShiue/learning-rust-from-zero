#!/usr/bin/env python3
"""Build this branch as a preview that lives below the production site.

The deployment workflow on main checks out this branch, runs this script, and
mounts the result at PREVIEW. The checked-in sources always keep the production
URLs, so this branch can be merged as it is: the script copies them to a
temporary directory and rewrites the URLs there.
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BRANCH = "next-gen"
OUTPUT = ROOT / "build" / f"{BRANCH}-site"
BASE = "https://andyshiue.github.io/learning-rust-from-zero/"
PREVIEW = f"{BASE}{BRANCH}/"
LANGUAGES = ("en", "zh-TW")
PRODUCTION_URL = re.compile(re.escape(BASE) + f"(?!{re.escape(BRANCH)}/)")


def rewrite(file: Path, old: str, new: str) -> None:
    text = file.read_text(encoding="utf-8")
    if old in text:
        file.write_text(text.replace(old, new), encoding="utf-8", newline="\n")


def copy_sources(work: Path) -> None:
    """Copy what the build needs, and point it at the preview URLs."""
    ignore = shutil.ignore_patterns("__pycache__", "*.pyc", "book", "build", "theme")
    for folder in ("scripts", "assets", "print", *LANGUAGES):
        shutil.copytree(ROOT / folder, work / folder, ignore=ignore)
    shutil.copy2(ROOT / "favicon.svg", work / "favicon.svg")

    fonts = ROOT / "build" / "fonts"
    if fonts.is_dir():
        shutil.copytree(fonts, work / "build" / "fonts")

    for lang in LANGUAGES:
        rewrite(work / lang / "book.toml", "/edit/main/", f"/edit/{BRANCH}/")
        for file in (work / lang / "book.toml", *(work / lang / "src").rglob("*.md")):
            rewrite(file, BASE, PREVIEW)
    # Both scripts build absolute URLs from their own site root.
    for name in ("normalize_public_urls.py", "add_seo_metadata.py"):
        rewrite(work / "scripts" / name, BASE.rstrip("/"), PREVIEW.rstrip("/"))


def finish_page(file: Path) -> None:
    """Keep search engines away from the preview, and check its URLs."""
    html = file.read_text(encoding="utf-8")
    if 'name="robots"' not in html:
        html = html.replace(
            "</head>", '<meta name="robots" content="noindex">\n</head>', 1
        )
        file.write_text(html, encoding="utf-8", newline="\n")
    if 'name="robots" content="noindex' not in html:
        raise ValueError(f"No robots metadata in {file}")
    if PRODUCTION_URL.search(html):
        raise ValueError(f"Production URL left in {file}")


def build(work: Path, with_pdf: bool) -> Path:
    def run(*command: str | Path) -> None:
        subprocess.run([str(part) for part in command], cwd=work, check=True)

    def python(script: str, *args: str | Path) -> None:
        run(sys.executable, "-B", f"scripts/{script}.py", *args)

    copy_sources(work)
    python("check_bilingual_mirror")
    python("prepare_mdbook_assets")

    site = work / "public"
    site.mkdir()
    for name in ("index.html", "404.html"):
        shutil.copy2(ROOT / name, site / name)
    shutil.copy2(ROOT / "favicon.svg", site / "favicon.svg")
    rewrite(site / "index.html", BASE, PREVIEW)
    rewrite(
        site / "404.html",
        'href="/learning-rust-from-zero/',
        f'href="/learning-rust-from-zero/{BRANCH}/',
    )

    for lang in LANGUAGES:
        run("mdbook", "build", lang, "--dest-dir", site / lang)
        python("package_reader_files", lang, "--book", site / lang)
        if with_pdf:
            run("bash", "scripts/build_print.sh", lang)
            shutil.copy2(work / lang / "book" / "rust-book-a4.pdf", site / lang / "book.pdf")

    python("normalize_public_urls", "public")
    python("add_seo_metadata", "public")
    for file in site.rglob("*.html"):
        finish_page(file)
    return site


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--pdf",
        action="store_true",
        help="also build the PDFs (needs Pandoc, XeLaTeX, and the fonts in BUILD.md)",
    )
    args = parser.parse_args()

    OUTPUT.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUTPUT.parent) as temporary:
        site = build(Path(temporary), args.pdf)
        if OUTPUT.exists():
            shutil.rmtree(OUTPUT)
        site.rename(OUTPUT)
    print(f"Built {OUTPUT.relative_to(ROOT).as_posix()}/ for {PREVIEW}")


if __name__ == "__main__":
    main()
