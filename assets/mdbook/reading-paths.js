// Shared between the two mdBook editions. The catalog comes from scripts/reading_paths.py.
(() => {
    "use strict";
    const book = window.rustPaths;
    const main = document.querySelector("#mdbook-content main");
    if (!book || !main) return;
    const { lessons, routes, notes, names, introductions, order, tipPaths } = book;
    const zh = document.documentElement.lang === "zh-TW";
    const t = (chinese, english) => zh ? chinese : english;
    const root = new URL(path_to_root || "./", location.href);
    const page = location.pathname.slice(root.pathname.length).replace(/\/$/, "/index.html");
    const picker = document.getElementById("path-picker");
    const bridge = document.getElementById("async-bridge");
    const BRIDGE = "async-bridge";
    const current = order.B.find(id => introductions[id]?.href === page ||
        lessons[id]?.href === page || lessons[id]?.alias === page);
    const hub = "reading-paths.html";
    const pathLabel = t("閱讀路線", "Reading paths");
    // Use the sidebar's URL convention both before and after normalization for deployment.
    const published = !!document.querySelector('#mdbook-sidebar a[href$="' + lessons["1.1"].alias + '"]');

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    }
    function link(label, href, cls) {
        const a = el("a", cls, label);
        a.href = href;
        return a;
    }
    function disclosure(title, cls) {
        const panel = el("details", cls);
        panel.append(el("summary", "", title));
        return panel;
    }
    function check(label, id, cls = "") {
        const input = el("input");
        input.type = "checkbox";
        input.dataset.read = id;
        input.setAttribute("aria-label", label);
        input.checked = done.has(id);
        input.addEventListener("change", () => {
            if (input.checked) done.add(id);
            else done.delete(id);
            delete readOn[id];
            if (input.checked && lessons[id]?.example_requires.some(p => tipPaths[id + "/" + p]?.includes(path))) {
                readOn[id] = path;
            }
            save();
            update();
        });
        const l = el("label", cls);
        l.append(input);
        return l;
    }
    function title(id) {
        if (id === BRIDGE) return t("非同步銜接說明", "Async bridge guide");
        if (introductions[id]) return introductions[id].label;
        return id + " " + lessons[id].title;
    }
    const storageKey = "learning-rust.paths.v1:" + root.pathname.replace(/(?:zh-TW|en)\/$/, "");
    let path = "B";
    let done = new Set();
    let readOn = {};
    let persistent = true;
    function restore() {
        let saved;
        try {
            saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
        } catch (e) {
            if (!(e instanceof SyntaxError)) persistent = false;
        }
        path = Object.hasOwn(routes, saved?.path) ? saved.path : "B";
        const valid = Array.isArray(saved?.done) ? saved.done : [];
        done = new Set(valid.filter(id => id === BRIDGE || Object.hasOwn(lessons, id) || Object.hasOwn(introductions, id)));
        readOn = Object.fromEntries([...done].filter(id => ["A", "C"].includes(saved?.readOn?.[id]))
            .map(id => [id, saved.readOn[id]]));
    }
    function save() {
        try {
            localStorage.setItem(storageKey, JSON.stringify({ path, done: [...done], readOn }));
        } catch {
            persistent = false;
        }
    }
    restore();
    const selected = new URL(location.href).searchParams.get("path");
    if (Object.hasOwn(routes, selected)) {
        path = selected;
        save();
        if (persistent) {
            const here = new URL(location.href);
            here.searchParams.delete("path");
            history.replaceState(null, "", here);
        }
    }
    function url(filename) {
        const target = new URL(filename, root);
        if (!persistent) target.searchParams.set("path", path);
        return target.href;
    }
    function href(id) {
        if (id === BRIDGE) return url(hub + "#async-bridge");
        if (introductions[id]) return url(introductions[id].href);
        const v = lessons[id];
        return url(v ? (published ? v.alias : v.href) : hub);
    }
    function alternate(filename) {
        // A single-language mdbook serve instance has no sibling edition.
        if (!root.pathname.endsWith(zh ? "/zh-TW/" : "/en/")) return null;
        const a = link(t("English", "繁體中文"), url((zh ? "../en/" : "../zh-TW/") + filename), "rp-lang");
        a.hreflang = a.lang = zh ? "en" : "zh-TW";
        return a;
    }
    const firstUnread = () => order[path].find(id => !done.has(id));
    const arrows = [...document.querySelectorAll(".nav-chapters, .mobile-nav-chapters")]
        .map(a => ({ a, href: a.href, title: a.title, label: a.getAttribute("aria-label") }));
    function setArrow(direction, address, label) {
        for (const a of document.querySelectorAll(".nav-chapters." + direction + ",.mobile-nav-chapters." + direction)) {
            a.href = address;
            a.title = label;
            a.setAttribute("aria-label", label);
        }
    }
    function navigation(prev, next) {
        setArrow("previous", href(prev), prev ? title(prev) : pathLabel);
        setArrow("next", href(next), next ? title(next) : pathLabel);
        const nav = el("nav", "rp-nav");
        nav.setAttribute("aria-label", pathLabel);
        nav.append(link("← " + (prev ? title(prev) : pathLabel), href(prev)),
                   link((next ? title(next) : pathLabel) + " →", href(next)));
        return nav;
    }
    function ranges() {
        const groups = [];
        let last;
        for (const id of routes.B) {
            if (!done.has(id)) continue;
            const [ch, ep] = id.split(".");
            if (last === ch + "." + (Number(ep) - 1)) groups.at(-1)[1] = id;
            else groups.push([id]);
            last = id;
        }
        return groups.map(g => g.join("–")).join(", ") || t("尚未勾選", "None marked yet");
    }
    function promptText(id) {
        const here = id ? title(id) : pathLabel;
        const readIntros = Object.keys(introductions).filter(k => done.has(k)).map(title);
        const status = done.has(BRIDGE) ? t("已讀", "read") : t("未勾選", "not marked as read");
        const partial = ["A", "C"].flatMap(r => {
            const list = routes[r].filter(k => readOn[k] === r);
            return list.length ? [t("依 " + r + " 勾選，部分範例可能略讀 ", "Examples possibly skipped on " + r + " in ") + list.join(", ")] : [];
        });
        return [
            t("請先閱讀壓縮檔的 GUIDE.md 和 PATHS.md，再依我的實際進度回答。", "Please read GUIDE.md and PATHS.md in the archive and answer at my actual level."),
            t("閱讀路線 ", "Path ") + path + " · " + names[path],
            t("目前在看 ", "Currently viewing ") + here,
            t("已讀導言 ", "Introductions marked as read ") + (readIntros.join(zh ? "、" : ", ") || t("尚未勾選", "None marked yet")),
            t("已勾選的原書集號 ", "Lessons marked as read ") + ranges(),
            ...partial,
            t("非同步銜接說明 ", "Async bridge guide ") + status,
            t("不要從目前集號推定前面都讀完了。依路線提示保留略讀的段落。", "Do not assume I finished all earlier lessons. Respect the sections deferred on my path."),
            t("其他補讀或跳過的段落（選填）", "Other sections I read or skipped (optional)"),
            t("我的問題 ", "My question "),
        ].join("\n");
    }
    function tutor(id) {
        const panel = disclosure(t("帶著進度問 AI 助教", "Ask the AI tutor with my progress"), "rp-tutor");
        const instructions = el("p");
        instructions.append(t("先上傳", "Upload the "), link(t("助教教材壓縮檔", "tutor archive"), url("rust-book-src.zip")),
            t("，再複製下列進度並補上問題。", " to your AI, then paste your progress and add a question."));
        const field = el("textarea");
        field.readOnly = true;
        field.rows = 7;
        field.dataset.tutor = id || "";
        field.setAttribute("aria-label", t("給助教的進度", "Progress for your tutor"));
        field.value = promptText(id);
        const copy = el("button", "rp-copy", t("複製進度", "Copy progress"));
        copy.type = "button";
        const result = el("span", "rp-status");
        result.role = "status";
        copy.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(field.value);
                result.textContent = t("已複製", "Copied");
            } catch {
                field.focus();
                field.select();
                result.textContent = t("已選取，請手動複製", "Text selected. Copy it manually.");
            }
        });
        panel.append(instructions, field, copy, result);
        return panel;
    }
    // Introductions and the bridge have their own checkboxes, separate from lesson counts.
    function update() {
        for (const input of document.querySelectorAll(".rp input[data-read]")) {
            input.checked = done.has(input.dataset.read);
        }
        for (const field of document.querySelectorAll(".rp textarea[data-tutor]")) {
            field.value = promptText(field.dataset.tutor);
        }
        for (const node of document.querySelectorAll(".rp-status")) node.textContent = "";
        for (const group of document.querySelectorAll(".rp-group")) {
            const inputs = [...group.querySelectorAll("input[data-read]")].filter(x => lessons[x.dataset.read]);
            group.querySelector(".rp-count").textContent = inputs.filter(x => x.checked).length + " / " + inputs.length;
        }
        for (const node of document.querySelectorAll("[data-rp-ref]")) {
            const read = done.has(node.dataset.rpRef);
            node.classList.toggle("rp-read", read);
            node.title = title(node.dataset.rpRef) + (read ? t(" · 已讀", " · Read") : "");
        }
        if (picker && bridge.hidden) {
            const first = firstUnread();
            const n = routes[path].filter(id => done.has(id)).length;
            const total = routes[path].length;
            const intros = order[path].filter(id => introductions[id]);
            const read = intros.filter(id => done.has(id)).length;
            const bar = document.getElementById("rp-meter");
            bar.max = total;
            bar.value = n;
            document.getElementById("rp-progress").textContent =
                t("已讀 ", "Read ") + n + " / " + total + t(" 集", " lessons") +
                t(" · 導言 ", " · Introductions ") + read + " / " + intros.length +
                (path === "C" ? (done.has(BRIDGE) ? t(" · 已讀銜接說明", " · Guide read") : t(" · 銜接說明未勾選", " · Guide unchecked")) : "");
            const next = document.getElementById("rp-continue");
            next.hidden = !first;
            next.textContent = first ? (n || read ? t("接著讀 ", "Continue ") : t("開始閱讀 ", "Start ")) +
                (lessons[first] ? first : title(first)) + " →" : "";
            next.href = href(first);
            document.getElementById("rp-complete").hidden = !!first;
            setArrow("next", first ? href(first) : url("afterword.html"), first ? title(first) : t("後記", "Afterword"));
        }
        for (const node of document.querySelectorAll(".rp-save")) {
            node.textContent = persistent
                ? t("勾選已讀即可記錄進度。同一瀏覽器的中英文版共用，切換路線會保留勾選。", "Check off what you’ve read. This browser shares your progress across paths and both languages.")
                : t("瀏覽器無法儲存進度，離開本頁前可複製給助教。", "Storage is unavailable. Copy your progress before leaving this page.");
        }
    }
    const descriptions = {
        A: t("從第一個程式到模組與測試，先做出一個能跑的小工具。", "Write your first program, organize it into modules and test it."),
        B: t("依原書順序讀完兩部與附錄。第一次學程式建議選這條。", "Follow the book and both appendices in order. Recommended for new programmers."),
        C: t("先做命令列工具，再學多執行緒與 Tokio。另讀一份銜接說明。", "Build a CLI, then explore threads and Tokio. Includes one extra bridge guide."),
    };
    function row(id, step) {
        const item = el("li", id === BRIDGE ? "rp-bridge" : introductions[id] ? "rp-introduction" : "");
        const text = title(id);
        const name = link(text, href(id));
        const ordinal = el("span", "rp-ordinal", step ? String(step) : id === BRIDGE ? "+" : "");
        item.append(check(t("已讀 ", "Read ") + text, id), ordinal, name);
        return item;
    }
    function groups() {
        const list = el("div", "rp-groups");
        const first = firstUnread();
        let section, entries, chapter;
        let step = 0;
        const steps = order[path];
        for (const [i, k] of steps.entries()) {
            // An introduction belongs to the group of the lesson that follows it.
            const lesson = introductions[k] ? steps[i + 1] : k;
            const n = lesson.split(".")[0];
            if (k !== BRIDGE && (chapter !== n || (path === "C" && k === "12.21"))) {
                chapter = n;
                const split = path === "C" && (n === "11" || n === "12");
                const name = split ? {
                    "11.1": t("命令列與檔案", "Command line and files"),
                    "11.10": t("錯誤處理", "Error handling"),
                    "12.1": t("非同步入門", "Async basics"),
                    "12.21": t("Tokio 實務", "Tokio in practice"),
                }[lesson] : introductions["intro-" + n].title;
                section = disclosure(n + "　" + name, "rp-group");
                section.querySelector("summary").append(el("span", "rp-count"));
                entries = el("ol", "rp-rows");
                section.append(entries);
                list.append(section);
            }
            if (k === first) section.open = true;
            entries.append(row(k, lessons[k] ? ++step : null));
        }
        return list;
    }
    function overview() {
        const controls = document.getElementById("path-controls");
        controls.classList.add("rp");
        const choices = el("div", "rp-choices");
        const body = el("div");
        function render() {
            const next = link("", href(), "rp-next");
            next.id = "rp-continue";
            const completion = el("strong", "", t("已完成這條路線", "Path complete"));
            completion.id = "rp-complete";
            const summary = el("div", "rp-summary");
            const count = el("span");
            count.id = "rp-progress";
            count.role = "status";
            const bar = el("progress");
            bar.id = "rp-meter";
            bar.setAttribute("aria-labelledby", count.id);
            const status = el("div", "rp-total");
            status.append(count, bar);
            summary.append(status, next, completion);
            body.replaceChildren(summary, el("p", "rp-save"));
            if (path === "A") {
                const setup = el("p", "rp-hint");
                setup.append(t("還沒有 Rust？讀完", "Need Rust? After the "), link(title("intro-1"), href("intro-1")),
                    t("後，請加讀 1.1 安裝 Rust。", ", read 1.1 to install Rust."));
                body.append(setup);
            } else if (path === "C") {
                const guide = el("p", "rp-hint");
                guide.append(t("讀完 12.6 後，插讀", "After 12.6, read the "), link(title(BRIDGE), href(BRIDGE)),
                    t("，再接 12.21。12.7～12.20 不會自動勾選。", " before 12.21. This leaves 12.7–12.20 unmarked."));
                body.append(guide);
            }
            body.append(tutor(), el("h2", "rp-list-title", t("閱讀順序", "Reading order")),
                el("p", "rp-caption", t("左欄是路線步驟，集號沿用原書。導言另行勾選，不占步數。", "The left column counts steps. Lessons keep their original numbers. Introductions have their own checkboxes and don’t count as steps.")), groups());
            update();
        }
        for (const key of Object.keys(names)) {
            const choice = el("label", "rp-choice");
            const radio = el("input");
            radio.type = "radio";
            radio.name = "reading-path";
            radio.value = key;
            radio.checked = path === key;
            radio.addEventListener("change", () => {
                path = key;
                save();
                render();
            });
            const count = routes[key].length + t(" 集", " lessons");
            const top = el("span", "rp-choice-top");
            top.append(el("span", "", key + " · " + count), radio);
            choice.append(top, el("strong", "", names[key]), el("span", "", descriptions[key]));
            choices.append(choice);
        }
        const language = alternate(hub);
        controls.replaceChildren(choices, body);
        if (language) controls.prepend(language);
        render();
    }

    function lessonTools() {
        const steps = order[path];
        const index = steps.indexOf(current);
        const lesson = lessons[current];
        const top = el("aside", "rp rp-lesson");
        const heading = el("div", "rp-line");
        const position = routes[path].indexOf(current) + 1;
        const label = path + " · " + names[path];
        const progress = index < 0 ? t("路線外補讀", "Extra reading") :
            introductions[current]?.label ?? (t("第 " + position + " 步", "Step " + position) + " / " + routes[path].length);
        heading.append(link(label, url(hub)), el("span", "", progress));
        const language = alternate(page);
        if (language) heading.append(language);
        const mark = check(t("已讀 ", "Read ") + title(current), current, "rp-mark");
        mark.append(t("已讀", "Read"));
        heading.append(mark);
        top.append(heading);

        if (lesson) lessonNotes(top, lesson);
        top.append(tutor(current));
        main.before(top);

        const bottom = el("div", "rp rp-end");
        const endMark = check(t("已讀 ", "Read ") + title(current), current, "rp-mark");
        endMark.append(lesson ? t("我讀完這一集了", "I’ve read this lesson") : t("我讀完導言了", "I’ve read this introduction"));
        bottom.append(endMark);
        if (path === "A" && current === "intro-1") {
            const setup = el("p", "rp-hint");
            setup.append(t("還沒有 Rust？請先加讀 ", "Need Rust? Before 1.2, read "), link(title("1.1"), href("1.1")), t("。", "."));
            bottom.append(setup);
        }
        if (index < 0) {
            bottom.append(link(t("返回我的路線", "Return to my path") + " →", url(hub)));
        } else if (path === "B" && index === steps.length - 1) {
            bottom.append(link(t("後記", "Afterword") + " →", url("afterword.html")));
        } else {
            bottom.append(navigation(steps[index - 1], steps[index + 1]));
        }
        main.after(bottom);
    }

    function lessonNotes(top, lesson) {
        const advised = Object.keys(tipPaths).filter(pair => pair.startsWith(current + "/") && tipPaths[pair].includes(path));
        const covered = p => path === "C" && notes.replacement[current + "/" + p];
        if (lesson.requires.some(covered)) {
            const reminder = el("div", "rp-hint");
            reminder.append(t("這一段會用到 ", "This section builds on "), link(title("12.6"), href("12.6")),
                t(" 與", " and the "), link(title(BRIDGE), href(BRIDGE)), t("。", "."));
            top.append(reminder);
        }
        for (const pair of advised) {
            const source = pair.split("/")[1];
            const hint = el("div", "rp-hint", notes.tip[pair] + " ");
            hint.append(link(t("補讀 ", "See ") + source, href(source)));
            top.append(hint);
        }
        const refs = disclosure(t("本集先修與延伸", "Prerequisites and further reading"), "rp-refs");
        const intro = "intro-" + current.split(".")[0];
        const categories = {
            requires: t("必要先修", "Required"),
            recommends: t("建議先讀", "Recommended"),
            example_requires: t("特定範例", "For some examples"),
            preview: t("後續解釋", "Explained later"),
        };
        for (const [key, name] of Object.entries(categories)) {
            const row = el("div", "rp-ref-line");
            const list = lesson[key].filter(p => key !== "requires" || !covered(p));
            if (key === "requires") list.unshift(intro);
            if (!list.length) continue;
            row.append(el("strong", "", name));
            for (const p of list) {
                const a = link(title(p), href(p));
                a.dataset.rpRef = p;
                row.append(a);
            }
            refs.append(row);
        }
        for (const p of lesson.requires.filter(covered)) {
            refs.append(el("p", "", t("銜接說明 · ", "Bridge guide · ") + covered(p)));
        }
        if (notes.preview[current]) refs.append(el("p", "", notes.preview[current]));
        top.append(refs);
    }

    function guideView() {
        // Keep mdBook's generated anchors usable for links into sections of the bridge.
        let hash = location.hash.slice(1);
        try { hash = decodeURIComponent(hash); } catch { hash = ""; }
        const target = document.getElementById(hash);
        const showGuide = target === bridge || (target && bridge.contains(target));
        picker.hidden = !!showGuide;
        bridge.hidden = !showGuide;
        document.querySelectorAll(".rp-guide-tools").forEach(n => n.remove());
        if (showGuide) {
            const back = link("← " + pathLabel, url(hub), "rp-guide-tools");
            bridge.before(back);
            const language = alternate(hub + "#async-bridge");
            if (language) {
                language.classList.add("rp-guide-tools");
                back.before(language);
            }
            const tools = el("div", "rp rp-guide-tools");
            const mark = check(t("已讀銜接說明", "I’ve read the bridge guide"), BRIDGE, "rp-mark");
            mark.append(t("已讀銜接說明", "I’ve read the bridge guide"));
            tools.append(mark, tutor(BRIDGE), navigation("12.6", "12.21"));
            bridge.after(tools);
            if (target === bridge) window.scrollTo(0, 0);
            else target.scrollIntoView();
        } else {
            overview();
            setArrow("previous", url("foreword.html"), t("前言", "Foreword"));
        }
        update();
    }

    const menu = link(pathLabel, url(hub), "rp-menu");
    menu.title = pathLabel;
    document.querySelector("#mdbook-menu-bar .right-buttons")?.prepend(menu);
    if (picker && bridge) {
        guideView();
        window.addEventListener("hashchange", guideView);
    } else if (current) {
        lessonTools();
        update();
    } else if (["", "index.html", "foreword.html"].includes(page)) {
        const entry = el("div", "rp rp-intro");
        entry.append(link(pathLabel + " →", url(hub)),
            el("span", "", t("快速入門、完整理解、實務應用", "Quick Start, Full Course, Practical Rust")));
        main.before(entry);
    }
    // Don't let mdBook's chapter shortcuts hijack radio controls or text selection.
    document.addEventListener("keydown", e => {
        if (e.target.closest?.(".rp") && e.target.matches("input,textarea") &&
            (e.key === "ArrowRight" || e.key === "ArrowLeft")) e.stopPropagation();
    }, true);
    function sync() {
        const old = path;
        restore();
        if (old !== path) {
            // A different path changes the previous and next links as well as the notes.
            if (picker) guideView();
            else if (current) {
                // Never reload or replace main. A reader can be editing a playground here.
                for (const item of arrows) {
                    item.a.href = item.href;
                    item.a.title = item.title;
                    item.a.setAttribute("aria-label", item.label);
                }
                document.querySelectorAll(".rp-lesson, .rp-end").forEach(node => node.remove());
                lessonTools();
                update();
            }
        } else update();
    }
    window.addEventListener("storage", e => {
        if (e.key === storageKey || e.key === null) sync();
    });
    window.addEventListener("pageshow", e => { if (e.persisted && persistent) sync(); });
})();
