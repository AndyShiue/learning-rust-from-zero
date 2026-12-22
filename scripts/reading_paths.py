"""Validate the curriculum and generate the same reading paths for mdBook and the AI tutor."""

from __future__ import annotations

import argparse
import csv
import json
import re
from itertools import groupby
from pathlib import Path
from zipfile import ZipFile

from edition_config import EDITION_CODES
from normalize_public_urls import public_alias

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "scripts" / "curriculum"
LENGTHS = {"A": 117, "B": 242, "C": 183}
EDGES = ("requires", "recommends", "example_requires", "preview")
BRIDGE = {"12.21/12.11", "12.21/12.12", "12.21/12.15", "12.22/12.10", "12.34/12.13"}
NAMES = {
    "zh-TW": {"A": "快速入門", "B": "完整理解", "C": "實務應用"},
    "en": {"A": "Quick Start", "B": "Full Course", "C": "Practical Rust"},
}


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def number(lesson: str) -> tuple[int, ...]:
    return tuple(map(int, lesson.split(".")))


def lesson_id(source: str) -> str:
    # The two unnumbered appendices occupy positions 8 and 13 in the printed sequence.
    directory, filename = source.split("/")
    prefix = filename.split("_", 1)[0]
    if directory.startswith("chapter"):
        return f"{int(directory[7:])}.{int(prefix)}"
    appendix = {"appendix1": 8, "appendix2": 13}[directory]
    return f"{appendix}.{ord(prefix) - ord('a') + 1}"


def curriculum():
    with (DATA / "lessons.tsv").open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file, delimiter="\t"))
    lessons = {}
    for row in rows:
        k = row["id"]
        require(k == lesson_id(row["source"]) and k not in lessons, f"Invalid or duplicate ID {k}")
        seen = set()
        item = {"source": row["source"]}
        for kind in EDGES:
            ids = [] if row[kind] == "-" else row[kind].split()
            for p in ids:
                require(p != k and p not in seen, f"{k}: duplicate dependency {p}")
                require((number(p) > number(k)) == (kind == "preview"), f"{k}: invalid {kind} {p}")
                seen.add(p)
            item[kind] = ids
        lessons[k] = item
    require(list(lessons) == sorted(lessons, key=number), "Unexpected book order")
    for k, item in lessons.items():
        for kind in EDGES:
            require(set(item[kind]) <= lessons.keys(), f"{k}: unknown {kind}")

    routes = {"B": list(lessons)}
    for path in ("A", "C"):
        ordered = sorted((int(row[path]), row["id"]) for row in rows if row[path] != "-")
        require([i for i, _ in ordered] == list(range(1, len(ordered)+1)), f"Broken steps in {path}")
        routes[path] = [k for _, k in ordered]
    require({key: len(v) for key, v in routes.items()} == LENGTHS, "Check path lengths")
    require(set(routes["A"]) < set(routes["C"]) < set(routes["B"]), "Check path inclusion")
    c = routes["C"]
    require(c.index("12.21") == c.index("12.6") + 1, "Missing bridge transition")
    require(not any(k in c for k in (f"12.{i}" for i in range(7, 21))), "Review bridge scope")

    # Simulate first-time reading. A bridge never grants an entire skipped lesson.
    tips = {}
    for r, ordered in routes.items():
        known = set()
        used = set()
        for k in ordered:
            for kind in EDGES[:-1]:
                for p in lessons[k][kind]:
                    if p in known:
                        continue
                    pair = f"{k}/{p}"
                    if kind == "requires":
                        require(r == "C" and "12.6" in known and pair in BRIDGE, f"{r} needs {p} before {k}")
                        used.add(pair)
                    else:
                        tips.setdefault(pair, []).append(r)
            known.add(k)
        require(used == (BRIDGE if r == "C" else set()), f"{r}: stale bridge rule")
    return lessons, routes, tips


def reading_order(route, ids):
    """Include each selected chapter's README once, even when C returns to chapter 11."""
    seen = set()
    for k in ids:
        ch = k.split(".")[0]
        if ch not in seen:
            yield "intro-" + ch
            seen.add(ch)
        if route == "C" and k == "12.21":
            yield "async-bridge"
        yield k


def localized(lang, lessons, routes, tips):
    src = ROOT / lang / "src"
    summary = (src / "SUMMARY.md").read_text(encoding="utf-8")
    order = {r: list(reading_order(r, ids)) for r, ids in routes.items()}
    introductions = {}
    for k, item in lessons.items():
        ch = k.split(".")[0]
        key = "intro-" + ch
        if key in introductions:
            continue
        intro = Path(item["source"]).with_name("README.md")
        heading = (src / intro).read_text(encoding="utf-8").splitlines()[0]
        require(heading.startswith("# "), f"Missing introduction title {intro}")
        title = heading[2:].replace("`", "").strip()
        label = title if intro.parent.name.startswith("appendix") else (
            f"第 {ch} 章" if lang == "zh-TW" else f"Chapter {ch}")
        introductions[key] = dict(title=title, source=intro.as_posix(), href=intro.with_name("index.html").as_posix(),
                                  label=label + ("導言" if lang == "zh-TW" else " introduction"))
    files = re.findall(r"\]\(((?:chapter|appendix)\d+/[^)\n]+\.md)\)", summary)
    sources = {**lessons, **introductions}
    require(files == [sources[k]["source"] for k in order["B"]],
            f"{lang}: chapter introductions or lessons differ from SUMMARY")
    for route, steps in order.items():
        first = {}
        for k in routes[route]:
            first.setdefault("intro-" + k.split(".")[0], k)
        pairs = set(zip(steps, steps[1:]))
        require([k for k in steps if k in introductions] == list(first) and first.items() <= pairs,
                f"{lang}: missing, repeated or misplaced introduction on {route}")
    require(summary.count("](reading-paths.md)") == 1, f"{lang}: missing path picker")
    notes = json.loads((DATA / f"notes.{lang}.json").read_text(encoding="utf-8"))
    expected = {"preview": {k for k, v in lessons.items() if v["preview"]},
                "tip": set(tips), "replacement": BRIDGE}
    for name, pairs in expected.items():
        require(set(notes[name]) == pairs and all(v.strip() for v in notes[name].values()),
                f"{lang}: check {name} text for {pairs ^ set(notes[name])}")
    catalog = {}
    for k, item in lessons.items():
        filename = item["source"]
        heading = (src / filename).read_text(encoding="utf-8").splitlines()[0]
        require(heading.startswith("# "), f"Missing lesson title {filename}")
        href = filename[:-3] + ".html"
        catalog[k] = dict(title=heading[2:].replace("`", "").strip(), href=href,
                          alias=public_alias(href), **{kind: item[kind] for kind in EDGES})
    for key in ("href", "alias"):
        require(len({row[key] for row in catalog.values()}) == len(catalog), f"Duplicate {key}")
    return dict(names=NAMES[lang], routes=routes, lessons=catalog, notes=notes,
                tipPaths=tips, introductions=introductions, order=order)


def compact(ids):
    groups = []
    for k in ids:
        ch, ep = number(k)
        if not groups or number(groups[-1][-1]) != (ch, ep - 1):
            groups.append([])
        groups[-1].append(k)
    return ", ".join(g[0] if len(g) == 1 else g[0] + "–" + g[-1] for g in groups) or "—"


def tutor_index(lang, book):
    def tr(zh, en):
        return zh if lang == "zh-TW" else en

    lines = [
        "<!-- Generated by scripts/reading_paths.py. Edit scripts/curriculum/ instead. -->",
        "# " + tr("閱讀路線與逐集先修", "Reading paths and lesson prerequisites"), "",
        tr("依 GUIDE.md 和讀者實際回報的進度使用本表。路線是建議順序。只有已確認完成的集數才算已讀。8.x 與 13.x 分別為附錄一、二。集號中的點分隔章與集，1.10 和 1.1 是不同集。",
           "Use GUIDE.md and the reader’s reported progress. These paths suggest an order. Count only confirmed completions. 8.x and 13.x denote Appendices I and II. IDs are chapter and episode pairs, so 1.10 and 1.1 are distinct."), "",
        tr("每章及附錄都先讀該章的 README.md，再讀下列集數。導言獨立記錄，不占步數。回到同一章時，已讀過的導言不必重讀。",
           "Start each chapter and appendix with its README.md. Track introductions separately from numbered steps. When a path returns to a chapter, readers who have already read its introduction can continue where they left off."), "",
    ]
    for r, name in book["names"].items():
        ids = book["routes"][r]
        lines.extend([f"## {r} · {name} ({len(ids)})", ""])
        if r == "A":
            lines.extend([tr("需要安裝工具時，在第 1 章導言之後、1.2 之前加讀 1.1。",
                             "If Rust needs installing, add 1.1 after the Chapter 1 introduction and before 1.2."), ""])
        start = 0
        for key, group in groupby(book["order"][r], key=lambda k: k.split(".")[0]):
            if key in book["introductions"]:
                intro = book["introductions"][key]
                lines.append(f"- [{intro['label']}]({intro['source']})")
            elif key == "async-bridge":
                lines.append("- **" + tr("插讀 ASYNC-BRIDGE.md，完成後接 12.21。銜接說明不占集數。",
                                         "Read ASYNC-BRIDGE.md before 12.21. This guide has no episode number.") + "**")
            else:
                block = list(group)
                lines.append(f"- {start+1}–{start+len(block)} → {compact(block)}")
                start += len(block)
        lines.append("")
    lines.extend(["## " + tr("實務線的銜接範圍", "Path C bridge limits"), "",
        tr("確認讀完 12.6 和銜接說明後，僅下列場合可使用對應概念。左邊是正在讀的集數，右邊是尚未讀過的來源。12.7～12.20 仍須依實際進度判斷。",
           "After confirming both 12.6 and the bridge, assume only the specific ideas below at the lessons on the left. The lessons on the right remain unread. Track 12.7–12.20 separately."), ""])
    for pair, text in book["notes"]["replacement"].items():
        lines.append("- " + pair.replace("/", " ← ") + " · " + text)
    for key, title in [("tip", tr("依路線給的局部提示", "Path-specific reading tips")),
                       ("preview", tr("可以延後的解釋", "Explanations to defer"))]:
        lines.extend(["", "## " + title, ""])
        for pair, text in book["notes"][key].items():
            who = "/".join(book["tipPaths"][pair]) + " · " if key == "tip" else ""
            lines.append("- " + who + pair.replace("/", " ← ") + " · " + text)
    lines.extend(["", "## " + tr("逐集索引", "Lesson index"), "",
        tr("必要表示主要目標會用到的先修。建議和範例只在需要時補充。延後指後續會解釋的集數。教學深度以該集正文和 PROGRESS 檔為準。",
           "Required lessons support the main goal. Recommended and example-specific references are conditional. Later points to a future explanation. Check the lesson and PROGRESS files for depth."), "",
        tr("| 集號 | 集名 | 必要 | 建議 | 範例 | 延後 |", "| ID | Title | Required | Recommended | Examples | Later |"),
        "| --- | --- | --- | --- | --- | --- |"])
    for k, v in book["lessons"].items():
        title = "`" + v["title"].replace("|", r"\|") + "`"
        lines.append("| " + " | ".join([k, title, *(compact(v[edge]) for edge in EDGES)]) + " |")
    return "\n".join(lines) + "\n"


def check_site(site, lang, book, data):
    """Verify the actual deployment tree, including normalized URLs and tutor archive."""
    base = site / lang
    hub = (base / "reading-paths.html").read_text(encoding="utf-8")
    require('id="path-controls"' in hub and 'id="async-bridge"' in hub and
            "{{#include" not in hub and "JoinHandle" in hub, f"{lang}: incomplete bridge or path page")
    first_intro = book["introductions"]["intro-1"]["href"]
    require(f'href="{first_intro}"' in hub and "/README.html" not in hub,
            f"{lang}: check the link to the first introduction without JavaScript")
    assets = re.findall(r'(?:src|href)="(theme/(?:paths-data|reading-paths)[^"]*\.(?:css|js))"', hub)
    require(len(assets) == 3 and all((base / a).is_file() for a in assets), f"{lang}: missing path assets")
    require("paths-data" in assets[1] and "reading-paths" in assets[2], f"{lang}: wrong script order")
    require((base / assets[1]).read_text(encoding="utf-8") == data, f"{lang}: stale website data")
    for item in [*book["lessons"].values(), *book["introductions"].values()]:
        page = item.get("alias", item["href"])
        html = (base / page).read_text(encoding="utf-8")
        require(all("../" + a in html for a in assets), f"{lang}: missing navigation in {page}")
    with ZipFile(base / "rust-book-src.zip") as archive:
        intros = [v["source"] for v in book["introductions"].values()]
        for file in ("GUIDE.md", "META.md", "PATHS.md", "ASYNC-BRIDGE.md", "PROGRESS-PART1.md",
                     "PROGRESS-PART2.md", "EXERCISES.md", "SUMMARY.md", *intros):
            require(archive.read(file) == (ROOT / lang / "src" / file).read_bytes(),
                    f"{lang}: missing or stale tutor file {file}")


def generate(check=True, site=None):
    common = curriculum()
    for lang in EDITION_CODES:
        book = localized(lang, *common)
        target = ROOT / lang / "src" / "PATHS.md"
        tutor = tutor_index(lang, book)
        if check:
            require(target.is_file() and target.read_text(encoding="utf-8") == tutor,
                    f"{lang}: stale PATHS.md. Run python3 -B scripts/reading_paths.py")
        else:
            target.write_text(tutor, encoding="utf-8", newline="\n")
        theme = ROOT / lang / "theme"
        theme.mkdir(exist_ok=True)
        data = "window.rustPaths = " + json.dumps(book, ensure_ascii=False, separators=(",", ":")) + ";\n"
        if site:
            check_site(site, lang, book, data)
            continue
        file = theme / "paths-data.js"
        if not file.is_file() or file.read_text(encoding="utf-8") != data:
            file.write_text(data, encoding="utf-8", newline="\n")
    print(f"Reading paths validated for both editions (A {LENGTHS['A']}, B {LENGTHS['B']}, C {LENGTHS['C']} + bridge).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the committed tutor indexes instead of updating them")
    parser.add_argument("--site", type=Path, help="Check a packaged site after URL normalization")
    args = parser.parse_args()
    generate(check=args.check or args.site is not None, site=args.site)
