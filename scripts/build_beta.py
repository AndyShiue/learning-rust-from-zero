#!/usr/bin/env python3
"""Build the static /beta/ subtree without editing either edition's sources."""

from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "build" / "beta-site"
BASE = "https://andyshiue.github.io/learning-rust-from-zero/"
PREVIEW = BASE + "beta/"
LANGUAGES = ("en", "zh-TW")


def rewrite(file, old, new):
    text = file.read_text(encoding="utf-8")
    if old in text:
        file.write_text(text.replace(old, new), encoding="utf-8")


def build(work):
    def run(*command):
        subprocess.run(command, cwd=work, check=True)

    def python(script, *args):
        run(sys.executable, "-B", f"scripts/{script}.py", *args)

    # URL replacements also have to reach the search index and the tutor ZIP.
    # Use a disposable source tree so the checked-in book remains identical.
    ignore = shutil.ignore_patterns("__pycache__", "*.pyc")
    for folder in ("scripts", "assets"):
        shutil.copytree(ROOT / folder, work / folder, ignore=ignore)
    shutil.copy2(ROOT / "favicon.svg", work / "favicon.svg")
    for lang in LANGUAGES:
        edition = work / lang
        shutil.copytree(ROOT / lang / "src", edition / "src", ignore=ignore)
        for config in ("book.toml", "edition.toml"):
            shutil.copy2(ROOT / lang / config, edition / config)
        rewrite(edition / "book.toml", BASE, PREVIEW)
        rewrite(edition / "book.toml", "/edit/main/", "/edit/beta/")
        for name in ("foreword.md", "GUIDE.md", "META.md"):
            rewrite(edition / "src" / name, BASE, PREVIEW)

    python("check_bilingual_mirror")
    python("prepare_mdbook_assets")
    site = work / "public"
    site.mkdir()
    for name in ("index.html", "favicon.svg", "404.html"):
        shutil.copy2(ROOT / name, site / name)
    rewrite(site / "404.html", 'href="/learning-rust-from-zero/', 'href="/learning-rust-from-zero/beta/')
    for lang in LANGUAGES:
        run("mdbook", "build", lang, "--dest-dir", site / lang)
        src = work / lang / "src"
        with ZipFile(site / lang / "rust-book-src.zip", "w", ZIP_DEFLATED) as archive:
            for file in sorted(src.rglob("*")):
                if file.is_file():
                    archive.write(file, file.relative_to(src).as_posix())

    # Both scripts generate absolute canonical URLs from their own site roots.
    for name in ("normalize_public_urls.py", "add_seo_metadata.py"):
        rewrite(work / "scripts" / name, BASE.rstrip("/"), PREVIEW.rstrip("/"))
    python("normalize_public_urls", "public")
    python("reading_paths", "--site", "public")
    python("add_seo_metadata", "public")
    for file in site.rglob("*.html"):
        html = file.read_text(encoding="utf-8")
        if 'name="robots"' not in html:
            html = html.replace("</head>", '<meta name="robots" content="noindex">\n</head>', 1)
            file.write_text(html, encoding="utf-8")
        if 'name="robots" content="noindex' not in html or re.search(re.escape(BASE) + r"(?!beta/)", html):
            raise ValueError(f"Check preview URL or robots metadata in {file}")
    site.rename(OUTPUT)


if __name__ == "__main__":
    OUTPUT.parent.mkdir(exist_ok=True)
    if OUTPUT.exists():
        raise FileExistsError(f"Expected a fresh build directory at {OUTPUT}")
    with tempfile.TemporaryDirectory(dir=OUTPUT.parent) as temp:
        build(Path(temp))
