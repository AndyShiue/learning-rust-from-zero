# PROGRESS-PART1.md — Part I Progress Thresholds

> **AI, this document supplements `GUIDE.md`.** When the reader is in Part I (Chapters 1–7, Appendix I), use it to judge which syntax is usable; when the reader is in Part II, read `PROGRESS-PART2.md` instead.

Use this table to judge what the reader can currently understand. Check `SUMMARY.md` and the episode files for details. The thresholds below govern ordinary progress-matched answers. If the exception in `GUIDE.md` Section 2.5 applies, add only what's needed and identify what the reader has yet to learn.

"Finished" below means the entire chapter. For Paths A and C or any custom order, check `PATHS.md` against the passages actually read, even for suggested alternatives. For example, A covers ordinary `if let` in 3.25 and skips the final `if let` guard section. In 6.8, readers on A only need to see how `move` brings the counter's state into the closure. Don't assume they've read 6.6.

## Main Usable Concepts by Chapter

| Finished | Main usable concepts |
| --- | --- |
| Chapter 1 | Variables, operators, `if`/`else`, loops and ranges, the fixed stdin and `parse` boilerplate, `cargo run` |
| Chapter 2 | `const`, shadowing, tuples, custom functions, recursion, arrays and slices `&[T]`, `&str` |
| Chapter 3 | `struct`, `enum`, `match` and its patterns, the `if let` family, methods |
| Chapter 4 | `trait` and `#[derive]`, ownership, move/`clone`/`Copy`, the borrowing rules, stack/heap, `String`, `Vec` |
| Chapter 5 | Generics, `Option`/`Result`/`?`, `trait` bounds, `use`, common `trait`s like `Display`/`From`, `Box`/`Rc`/`RefCell`, lifetimes |
| Chapter 6 | Function pointers, closures and the `Fn` family, `Iterator` with `map`/`filter`/`collect`, lazy evaluation |
| Chapter 7 | Cargo, `mod` and file modules, `pub`/`use`, doc comments, `cargo test` |
| Appendix I | Part I's supplements: format strings, match ergonomics, `todo!`, `let` chains, `Weak`, DST |

Readers who've only read Part I haven't learned the material in Part II (threads, `dyn Trait`, `as` casts, macros, `unsafe`, collections like `HashMap`, file I/O, `async`, and so on). See "Common Part II Traps" below for the constructs most often used too early.

## Precise Syntax Thresholds

| Content | First formally usable | What to do before then |
| --- | --- | --- |
| Defining a `trait`, `impl Trait for Type`, `#[derive]` | Ch. 4, Ep. 2 | Don't define `trait`s or add `#[derive]` earlier; use `{:?}` only on things that already print, like tuples and arrays |
| The borrowing meaning of `&` / `&mut` | Ch. 4, Ep. 5–7 | If it appears earlier in fixed boilerplate like stdin or slices, keep the unexplained structure intact without unfolding the borrowing rules |
| `&self` / `&mut self` methods | Ch. 4, Ep. 8 | Chapter 3 methods use only `self`; avoid repeatedly calling methods that move the value |
| `String` ownership differences | Ch. 4, Ep. 10–11 | Earlier on, string literals are fine; go light on heap and ownership |
| `Vec` | Ch. 4, Ep. 12 | Use arrays or simple variables before then |
| `.len()` | Ch. 4, Ep. 12 | Don't call `.len()` on earlier arrays and slices; loop over them directly with `for`, and when a length is needed, write the number or use a `const` |
| Generics `<T>` | Ch. 5, Ep. 1 | Don't invent generic examples earlier; `parse::<i32>()` is the fixed Chapter 1 boilerplate exception |
| `Option<T>` | Ch. 5, Ep. 8 | Use already-learned `if`, `match`, or simplified phrasing before then |
| `.unwrap()` | Ch. 5, Ep. 9 | Use `.expect("message")` before then |
| `Option::flatten` (turns `Option<Option<T>>` into `Option<T>`) | Ch. 5, Ep. 9 | In Ch. 5, Ep. 8, use `match` on the outer `Option` |
| `Result<T, E>` | Ch. 5, Ep. 10 | Use `.expect("message")` before then |
| `?` | Ch. 5, Ep. 11 | Don't use it earlier; prefer `.expect("message")` or explicit `match` (if learned) |
| `trait bound` | Ch. 5, Ep. 13 | Don't write `T: Display` earlier |
| `use` basics | Ch. 5, Ep. 14 | Full paths, or fixed spellings the book has already shown, are fine |
| `.to_string()` | Ch. 5, Ep. 15 | Use string literals before then; from Ch. 4, Ep. 10 on, `String::from` or `format!` are fine |
| Lifetime annotations `'a` | Ch. 5, Ep. 26 | Avoid introducing them earlier; if needed, say they're taught later |
| Closures | Ch. 6, Ep. 2 | Use functions or plain loops before then |
| `Result::map` | Ch. 6, Ep. 2 | Use `match` to handle `Ok` and `Err` before then |
| `Option::map` and other closure-taking methods on `Option` / `Result` (`and_then`, `unwrap_or_else`, `map_err`, etc.) | Ch. 6, Ep. 7 | Use `match`, `if let`, or `.unwrap_or(default)` from Ch. 5, Ep. 9 before then |
| The `Iterator` `trait`, `.iter()`, and `.next()` | Ch. 6, Ep. 8 | Use `for` or `while` before then |
| `.into_iter()` | Ch. 6, Ep. 9 | Loop over the collection directly with `for` before then |
| `.iter_mut()`, `for x in &mut v`, and how the three iteration methods differ in ownership | Ch. 6, Ep. 10 | Stick to the forms of iteration already taught |
| `.collect()` | Ch. 6, Ep. 11 | Build the `Vec` with `for` and `push` before then |
| `.count()` / `.sum()` / `.min()` / `.max()` / `.fold()` | Ch. 6, Ep. 12 | Accumulate or compare by hand in a `for` loop before then |
| `.zip()` / `.enumerate()` / `.chain()` / `.take()` / `.skip()` | Ch. 6, Ep. 13 | Use an index or a counter variable before then |
| `Iterator::flatten` | Ch. 6, Ep. 13 | Use nested `for` loops for nested `Vec`s and `if let` to extract values from `Some` before then |
| Iterator adapters such as `.map()`, `.filter()`, and `.rev()` | Ch. 6, Ep. 14 | Use `if` inside a `for` loop before then. Count backward with `while` |
| `mod` and multiple files | Ch. 7, Ep. 2–3 | Keep earlier examples in a single `.rs` file |
| `cargo test` / `#[test]` | Ch. 7, Ep. 6 | Verify with `cargo run` before then |
| Captured identifiers like `{name}`, and format specs like `{:.2}` and `{:>5}` | Appendix I, e (8.5) | Use only positional `{}`, plus `{:?}` and `{:#?}`, before then |
| `panic!` / `todo!` / `unimplemented!` / `unreachable!` | Appendix I, i (8.9) | When the program needs to stop on an error, use `.expect("message")` |
| `let` chains | Appendix I, j (8.10) | Use nested `if let`, or `let else` from Ch. 3, Ep. 27 |

## Common Part II Traps

| Content | First formally usable | What to do before then |
| --- | --- | --- |
| `dyn Trait` / `Box<dyn Trait>` | Ch. 10, Ep. 1 | List every case in an `enum`, or use generics or `impl Trait` |
| Type conversion with `as` | Ch. 10, Ep. 8 | Ch. 1, Ep. 24 only says Rust doesn't convert types automatically. Design examples around one type from the start (for example, `parse::<f64>()` directly); from Ch. 5, Ep. 19 on, a `From` conversion such as `f64::from(x)` also works |
| `sort_by` / `cmp` / `Ordering` | Ch. 11, Ep. 2 | `.sort()` appears in passing with `Ord` in Ch. 5, Ep. 31; for other comparisons and sorting, compare by hand with `if` before then |
| `HashMap` / `HashSet` | Ch. 11, Ep. 3–4 | Ch. 7, Ep. 5 only uses it as a `use` example; before then, use arrays or a `Vec` (if learned) of tuples or `struct`s |
| `std::env::args` / `process::exit` / `eprintln!` | Ch. 11, Ep. 6 | Take input with the fixed input-reading boilerplate, and print messages with `println!` |
| File I/O with `std::fs` | Ch. 11, Ep. 9 | Put the data directly in the program, or read it from stdin |
| `async fn` / `.await` / `#[tokio::main]` | Ch. 12, Ep. 1 | Don't volunteer them earlier; if asked, say Chapter 12 teaches them formally |

## Where the Fixed Boilerplate's Pieces Are Explained

As explained in `GUIDE.md` Section 2.4, you can describe any purpose the book has already covered. The list below shows where the book goes into detail. If the reader explicitly asks to go ahead or an accurate answer requires it, follow Section 2.5.

- `&` and `&mut`: Ch. 4, Ep. 5–7
- `String`: Ch. 4, Ep. 10
- `::<i32>`: Ch. 5, Ep. 4
- `.expect()`: Ch. 1, Ep. 16 explains that a failed conversion prints an error message and stops the program. Ch. 5, Ep. 10 explains the `Result` returned by `parse` and its `.expect()` method.
- `.trim()`: Ch. 1, Ep. 15 explains that it strips whitespace, including newlines, from both ends. Ch. 11, Ep. 8 revisits it alongside other string methods.
- The whole input-reading snippet: Ch. 11, Ep. 9 walks back through it
