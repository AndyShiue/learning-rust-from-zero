# The Ledger

This is a small, **optional** project, completely separate from the main text of the tutorial. The main text never mentions it, and you won't miss any concepts if you skip it.

The examples in the tutorial are all very small, and only show one thing at a time. If you'd like to see what these concepts look like **put together**, have a look here. We'll make a small bookkeeping tool that starts from a dozen or so lines and grows step by step:

| Step | What we do | Read up to |
|---|---|---|
| 1 | Add up the amounts | Chapter 1 |
| 2 | Describe the data with types | Chapter 5 |
| 3 | Understand the user's commands | Chapter 6 |
| 4 | Queries and statistics | Chapter 8 |
| 5 | Split into modules, and add tests | Chapter 8 |
| 6 | Save to a file | Chapter 8 |
| 7 | Swap out the way it's saved | Chapter 8 |
| 8 | Let many people use it together | Chapter 12 |

The point isn't bookkeeping, but **why each step makes the changes it does**. Real software rarely has a beautiful architecture from the start. It's gradually tidied up as new requirements appear.

Just reading is fine. If you'd like to follow along, please create a project of your own:

```bash
cargo new bookkeeping
```
