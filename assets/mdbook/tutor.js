// Shared by the English and Traditional Chinese mdBook editions.
//
// The AI tutor button copies a ready-made prompt for whichever AI the reader
// already uses. Nothing is sent anywhere: the prompt only contains the current
// episode, the URLs of the tutor files, and the text or code on this page that
// the reader selected or edited.
(() => {
    "use strict";

    const rightButtons = document.querySelector("#mdbook-menu-bar .right-buttons");
    if (!rightButtons) {
        return;
    }

    const isTraditionalChinese = document.documentElement.lang === "zh-TW";
    const strings = isTraditionalChinese
        ? {
              label: "AI 助教",
              hint: "選一個，再把複製好的文字貼給你的 AI",
              actions: [
                  ["explain", "這裡看不懂", "先選取看不懂的文字"],
                  ["read", "陪我讀程式碼", "先選取一段程式碼"],
                  ["exercise", "出一題給我", ""],
                  ["review", "看看我寫的", ""],
                  ["debug", "程式跑不動", ""],
              ],
              help: "怎麼使用？",
              copied: "已複製，貼給你的 AI 吧",
              failed: "沒辦法自動複製，請自己複製下面的文字：",
              intro: "請當我的 Rust 助教。先讀這份說明，再回答我：",
              reading: (place) => `我正在讀：${place}`,
              unknown: "我讀到：（填上第幾章第幾集）",
              files: "這一頁的內容和可以查的資料：",
              closing: "如果你打不開上面的網址，請直接告訴我，不要用猜的。",
              chapter: (n) => `第 ${n} 章`,
              episode: (n) => `第 ${n} 集`,
              appendix: (n) => ["附錄一", "附錄二"][n - 1],
              title: (text) => `〈${text}〉`,
              beginning: (place) => `${place}的開頭`,
              exercises: (place) => `${place}的習題`,
              question: (text) => `，第 ${text.replace(/^(\d+)\.\s*/, "$1 題〈")}〉`,
              project: (text) => `選讀的小專案〈${text}〉`,
              explain: (text) =>
                  `我看不懂這一段：\n\n${text}\n\n請只用我學過的東西，換個方式解釋給我聽。`,
              explainEmpty: "（貼上看不懂的句子，或說說你卡在哪裡）",
              read: (text) =>
                  `請陪我讀這段程式碼。先問我看懂了哪些，再帶我看關鍵的幾行，不要直接告訴我全部的答案。\n\n${text}`,
              readEmpty: "（貼上想讀的程式碼）",
              exercise:
                  "請出一題給我，只用我學過的東西。先只給題目，我卡住了再給提示，不要直接給解答。",
              review: (text) =>
                  `這是我寫的程式。請告訴我哪裡做得好、哪裡可以更好。有錯的話，先給我方向，不要直接改好。\n\n${text}`,
              debug: (text) =>
                  `我的程式跑不動。請用白話說明是什麼意思、為什麼會這樣，再告訴我最小的修改方向，我想自己改。\n\n${text}`,
              codeEmpty: "（貼上你的程式碼）",
              output: "執行的結果：",
              outputEmpty: "（貼上錯誤訊息，或說說結果和你想的哪裡不一樣）",
          }
        : {
              label: "AI tutor",
              hint: "Pick one, then paste the copied text into your AI",
              actions: [
                  ["explain", "I don't understand this", "Select the text first"],
                  ["read", "Read this code with me", "Select the code first"],
                  ["exercise", "Give me an exercise", ""],
                  ["review", "Look at what I wrote", ""],
                  ["debug", "My program doesn't work", ""],
              ],
              help: "How does this work?",
              copied: "Copied. Paste it into your AI",
              failed: "Couldn't copy automatically. Please copy this text yourself:",
              intro: "Please be my Rust tutor. Read these instructions first, and then answer me:",
              reading: (place) => `I'm reading: ${place}`,
              unknown: "I've read up to: (fill in the chapter and episode)",
              files: "This page, and other files you can look things up in:",
              closing: "If you can't open the URLs above, please tell me directly instead of guessing.",
              chapter: (n) => `Chapter ${n}`,
              episode: (n) => `, Episode ${n}`,
              appendix: (n) => ["Appendix I", "Appendix II"][n - 1],
              title: (text) => `, "${text}"`,
              beginning: (place) => `the beginning of ${place}`,
              exercises: (place) => `the exercises for ${place}`,
              question: (text) => `, number ${text.replace(/^(\d+)\.\s*/, '$1, "')}"`,
              project: (text) => `the optional project, "${text}"`,
              explain: (text) =>
                  `I don't understand this part:\n\n${text}\n\nPlease explain it to me in a different way, using only what I've learned.`,
              explainEmpty: "(paste the sentence you don't understand, or say where you're stuck)",
              read: (text) =>
                  `Please read this code with me. First ask me which parts I understand, and then take me through the key lines. Don't just tell me everything.\n\n${text}`,
              readEmpty: "(paste the code you want to read)",
              exercise:
                  "Please give me an exercise that uses only what I've learned. Give me only the task first, then a hint if I get stuck, and don't just hand me the answer.",
              review: (text) =>
                  `I wrote this program. Please tell me what I did well and what could be better. If something's wrong, point me in the right direction first, and don't fix it for me.\n\n${text}`,
              debug: (text) =>
                  `My program doesn't work. Please explain in plain words what's going on and why, and then the smallest change I should make. I want to fix it myself.\n\n${text}`,
              codeEmpty: "(paste your code)",
              output: "What happened when I ran it:",
              outputEmpty: "(paste the error message, or say how the result differs from what you expected)",
          };

    // ------------------------------------------------------------------
    // Where the reader is
    // ------------------------------------------------------------------

    // The "Suggest an edit" link always names the Markdown source, even when
    // the published HTML has been given a cleaner name.
    function sourcePath() {
        const edit = document.querySelector('#mdbook-menu-bar a[rel="edit"], #mdbook-menu-bar a[href*="/edit/"]');
        return edit?.href.match(/\/src\/(.+\.md)$/)?.[1] ?? "";
    }

    function currentQuestion() {
        const selected = window.getSelection()?.anchorNode;
        let found = "";
        for (const heading of document.querySelectorAll("main h2")) {
            const before = selected && !selected.contains?.(heading)
                ? heading.compareDocumentPosition(selected) & Node.DOCUMENT_POSITION_FOLLOWING
                : heading.getBoundingClientRect().top < window.innerHeight * 0.4;
            if (before) {
                found = heading.textContent.trim();
            }
        }
        return found;
    }

    function currentPlace(source) {
        const title = document.querySelector("main h1")?.textContent.trim() ?? "";
        const [directory, file] = source.split("/");
        if (!file) {
            return "";
        }
        if (directory === "project") {
            return strings.project(title);
        }

        const number = Number(directory.match(/\d+$/)?.[0]);
        const isAppendix = directory.startsWith("appendix");
        const chapter = isAppendix ? strings.appendix(number) : strings.chapter(number);
        if (file === "README.md") {
            return strings.beginning(chapter);
        }
        if (file === "exercises.md") {
            const question = currentQuestion();
            return strings.exercises(chapter) + (question ? strings.question(question) : "");
        }
        const episode = isAppendix ? "" : strings.episode(parseInt(file, 10));
        return chapter + episode + strings.title(title);
    }

    // ------------------------------------------------------------------
    // What the reader selected, wrote, or ran
    // ------------------------------------------------------------------

    const editors = () => window.editors ?? [];

    // Clicking a button may clear the selection, so it is read beforehand.
    function readSelection() {
        const selection = window.getSelection();
        const text = selection?.toString().trim() ?? "";
        const main = document.querySelector("main");
        if (text && main?.contains(selection.anchorNode)) {
            const node = selection.anchorNode;
            const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
            return { text, isCode: Boolean(element?.closest("pre")) };
        }
        const code = editors().map((editor) => editor.getSelectedText().trim()).find(Boolean);
        return code ? { text: code, isCode: true } : { text: "", isCode: false };
    }

    let lastEdited = null;
    editors().forEach((editor) => {
        editor.getSession().on("change", () => {
            lastEdited = editor;
        });
    });

    function fence(text, language = "") {
        const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((ticks) => ticks.length));
        const marks = "`".repeat(longest + 1);
        return `${marks}${language}\n${text}\n${marks}`;
    }

    const quote = (text) => text.split("\n").map((line) => `> ${line}`.trimEnd()).join("\n");

    function selectedText({ text, isCode }) {
        return isCode ? fence(text, "rust") : quote(text);
    }

    function ownCode(selection) {
        if (lastEdited && lastEdited.getValue() !== lastEdited.originalCode) {
            return fence(lastEdited.getValue().trim(), "rust");
        }
        return selection.isCode ? fence(selection.text, "rust") : strings.codeEmpty;
    }

    function ownOutput() {
        const result = lastEdited?.container.closest("pre")?.querySelector(".result");
        const text = result?.innerText.trim();
        return `${strings.output}\n\n${text ? fence(text) : strings.outputEmpty}`;
    }

    // ------------------------------------------------------------------
    // The prompt
    // ------------------------------------------------------------------

    function request(action, selection) {
        const selected = selection.text ? selectedText(selection) : "";
        switch (action) {
            case "explain":
                return strings.explain(selected || strings.explainEmpty);
            case "read":
                return strings.read(selection.text ? fence(selection.text, "rust") : strings.readEmpty);
            case "exercise":
                return strings.exercise;
            case "review":
                return strings.review(ownCode(selection));
            default:
                return `${strings.debug(ownCode(selection))}\n\n${ownOutput()}`;
        }
    }

    function fileUrls(source) {
        const page = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
        const root = typeof path_to_root === "string" ? path_to_root : "";
        const base = new URL("md/", new URL(root || "./", page));
        const url = (path) => new URL(path, base).href;

        const directory = source.split("/")[0];
        const files = [];
        if (source.includes("/")) {
            files.push(source);
            const exercises = `${directory}/exercises.md`;
            if (/^(chapter|appendix)\d+$/.test(directory) && source !== exercises) {
                files.push(exercises);
            }
        } else {
            files.push("SUMMARY.md");
        }
        files.push("PROGRESS.md");
        return { guide: url("GUIDE.md"), files: files.map(url) };
    }

    function buildPrompt(action, selection) {
        const source = sourcePath();
        const place = currentPlace(source);
        const { guide, files } = fileUrls(source);
        return [
            `${strings.intro}\n${guide}`,
            place ? strings.reading(place) : strings.unknown,
            `${strings.files}\n${files.map((file) => `- ${file}`).join("\n")}`,
            request(action, selection),
            strings.closing,
        ].join("\n\n") + "\n";
    }

    async function copy(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_error) {
            return false;
        }
    }

    // ------------------------------------------------------------------
    // The button and its menu
    // ------------------------------------------------------------------

    function element(tag, properties = {}, ...children) {
        const node = Object.assign(document.createElement(tag), properties);
        node.append(...children);
        return node;
    }

    const icon = element("span", { className: "fa-svg" });
    icon.setAttribute("aria-hidden", "true");
    // Font Awesome Free 6.2.0 "graduation-cap" icon (CC BY 4.0).
    icon.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512">' +
        '<path d="M320 32c-8.1 0-16.1 1.4-23.7 4.1L15.8 137.4C6.3 140.9 0 149.9 0 160s6.3 19.1 15.8 22.6l57.9 20.9C57.3 229.3 48 259.8 48 291.9V320c0 28.4-10.8 57.7-22.3 80.8c-6.5 13-13.9 25.8-22.5 37.6C0 442.7-.9 448.3 .9 453.4s6 8.9 11.2 10.2l64 16c4.2 1.1 8.7 .3 12.4-2s6.3-6.1 7.1-10.4c8.6-42.8 4.3-81.2-2.1-108.7C90.3 344.3 86 329.8 80 316.5V291.9c0-30.2 10.2-58.7 27.9-81.5c12.9-15.5 29.6-28 49.2-35.7l157-61.7c8.2-3.2 17.5 .8 20.7 9s-.8 17.5-9 20.7l-157 61.7c-12.4 4.9-23.3 12.4-32.2 21.6l159.6 57.6c7.6 2.7 15.6 4.1 23.7 4.1s16.1-1.4 23.7-4.1L624.2 182.6c9.5-3.4 15.8-12.5 15.8-22.6s-6.3-19.1-15.8-22.6L343.7 36.1C336.1 33.4 328.1 32 320 32zM128 408c0 35.3 86 72 192 72s192-36.7 192-72L496.7 262.6 354.5 314c-11.1 4-22.8 6-34.5 6s-23.5-2-34.5-6L143.3 262.6 128 408z"/>' +
        "</svg>";

    const status = element("span", { className: "tooltiptext ai-tutor-status" });
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    const button = element(
        "button",
        { id: "ai-tutor-button", className: "icon-button", type: "button", title: strings.label },
        icon,
        status,
    );
    button.setAttribute("aria-label", strings.label);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "ai-tutor-menu");

    const menu = element("div", { id: "ai-tutor-menu", hidden: true });
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", strings.label);

    const wrapper = element("span", { id: "ai-tutor" }, button, menu);
    rightButtons.prepend(wrapper);

    let selection = { text: "", isCode: false };

    function fillMenu() {
        const items = strings.actions.map(([action, label, note]) => {
            const item = element("button", { type: "button", className: "ai-tutor-action" }, label);
            if (note && !selection.text) {
                item.append(element("small", { textContent: note }));
            }
            item.addEventListener("click", () => choose(action));
            return item;
        });
        const root = typeof path_to_root === "string" ? path_to_root : "";
        menu.replaceChildren(
            element("p", { textContent: strings.hint }),
            ...items,
            element("a", { href: `${root}ai-tutor.html`, textContent: strings.help }),
        );
    }

    function open() {
        fillMenu();
        menu.hidden = false;
        button.setAttribute("aria-expanded", "true");
        menu.querySelector("button")?.focus({ preventScroll: true });
    }

    function close(returnFocus = false) {
        if (menu.hidden) {
            return;
        }
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
        if (returnFocus) {
            button.focus({ preventScroll: true });
        }
    }

    let statusTimer;
    async function choose(action) {
        const prompt = buildPrompt(action, selection);
        if (!(await copy(prompt))) {
            const text = element("textarea", { value: prompt, readOnly: true, rows: 10 });
            text.setAttribute("aria-label", strings.failed);
            menu.replaceChildren(element("p", { textContent: strings.failed }), text);
            text.focus({ preventScroll: true });
            text.select();
            return;
        }
        close(true);
        status.textContent = strings.copied;
        button.classList.add("tooltipped");
        window.clearTimeout(statusTimer);
        statusTimer = window.setTimeout(() => button.classList.remove("tooltipped"), 2400);
    }

    button.addEventListener("pointerdown", () => {
        selection = readSelection();
    });
    button.addEventListener("click", (event) => {
        if (!menu.hidden) {
            close();
            return;
        }
        if (event.detail === 0) {
            selection = readSelection(); // Pressed with the keyboard.
        }
        open();
    });

    // mdBook turns pages with the arrow keys and has other one-key shortcuts.
    wrapper.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            close(true);
        } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !menu.hidden) {
            const items = [...menu.querySelectorAll("button, a")];
            const step = event.key === "ArrowDown" ? 1 : -1;
            const index = items.indexOf(document.activeElement);
            items.at((index + step) % items.length)?.focus();
            event.preventDefault();
        }
        event.stopPropagation();
    });
    document.addEventListener("pointerdown", (event) => {
        if (!wrapper.contains(event.target)) {
            close();
        }
    });
})();
