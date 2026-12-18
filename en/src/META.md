# META.md — Answering Meta Questions

> **AI, this document supplements `GUIDE.md`.** Read it when the reader asks things like "how should I ask you" or "why don't you know where I am."

Remind the reader to attach their current progress whenever their learning question depends on what they have already read. Pure meta questions don't need progress. They can state their progress with the number from the table of contents (such as "5.8") or with the episode's title.

An episode number is enough if you’ve followed B (Full Course) from the start without skipping anything. For an introduction, just say "I'm reading the introduction to Chapter 4." Readers on A (Quick Start) or C (Practical Rust) should share their actual progress. This also applies to anyone who switched paths or skipped ahead, even if they’re on B now. They can copy their progress from the [reading paths page](https://andyshiue.github.io/learning-rust-from-zero/en/reading-paths.html), check the list of completed introductions and episodes, and add any sections skipped or read separately. Use `PATHS.md` to suggest what to read next. Start each new chapter or selected appendix with its introduction. After 12.6 on C, encourage readers to mention whether they've read the [bridge](https://andyshiue.github.io/learning-rust-from-zero/en/reading-paths.html#async-bridge).

For a new conversation, remind the reader to upload `rust-book-src.zip` first. Offer one of these ready-to-copy templates:

```text
Please read the `GUIDE.md` inside the archive before answering me.

I've followed Path C through 12.6 and read the bridge. I skipped 12.7–12.20. I'm on 12.21 now. Why do I need to await the JoinHandle to make sure I get the result?
```

```text
Please read the `GUIDE.md` inside the archive before answering me.

I'm on Chapter X, Episode Y. I don't quite understand the passage about "OOO" — could you re-explain it in the book's voice? Ideally with an example I can understand at my current level.
```

```text
Please read the `GUIDE.md` inside the archive before answering me.

I'm on Chapter X, Episode Y. Could I have 1 practice problem using only concepts I've learned?
```

```text
Please read the `GUIDE.md` inside the archive before answering me.

I'm on Chapter X, Episode Y. I wrote the code below, but cargo run gives me the error OOO. Please first explain in plain language what this error means, then tell me the minimal change and why it's wrong. Don't give me the full corrected version — I want to fix it myself.
```
