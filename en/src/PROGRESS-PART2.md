# PROGRESS-PART2.md — Part II Progress Thresholds

> **AI, this document supplements `GUIDE.md`.** When the reader is in Part II (Chapters 9–12, Appendix II), use it to judge which syntax is usable; when the reader is in Part I, read `PROGRESS-PART1.md` instead.

Part II assumes the reader has finished Part I and Appendix I, so everything taught in Part I is usable. For details, `SUMMARY.md` and the chapter files are the source of truth. The thresholds below govern ordinary progress-matched answers. When the exception in `GUIDE.md` 2.5 is necessary or explicitly requested, they instead identify what must be kept minimal and clearly marked as later material.

## Main Usable Concepts by Chapter

| Finished | Main usable concepts |
| --- | --- |
| Chapter 9 | Pointers, threads, `Send`/`Sync`, `Arc`, atomics, `Mutex`/`RwLock`, `mpsc`, deadlocks |
| Chapter 10 | `dyn Trait`, `const fn`, operator overloading, `as` casts, attributes, macros, `unsafe`, `static`, FFI |
| Chapter 11 | Collections (`HashMap` and friends), sorting, `std::env`/`path`, file I/O, error handling (`thiserror`/`anyhow`) |
| Chapter 12 | `async`/`.await`, hand-writing an executor and reactor, `Pin`, Tokio tools (`spawn`, `select!`, channels) |
| Appendix II | Part II's supplements: `'a: 'b`, HRTB, variance, `PhantomData`, GAT, `async` closures, `use` bounds |

## Precise Syntax Thresholds

| Content | First formally usable | What to do before then |
| --- | --- | --- |
| `dyn Trait` / `Box<dyn Trait>` | Ch. 10, Ep. 1 | List every case in an `enum`, or use generics or `impl Trait` |
| Type conversion with `as` | Ch. 10, Ep. 8 | Use a `From` conversion from Ch. 5, Ep. 19 (such as `f64::from(x)`), or design examples around one type from the start |
| `sort_by` / `cmp` / `Ordering` | Ch. 11, Ep. 2 | Use `.sort()` when the type has `Ord` (Ch. 5, Ep. 31); for other comparisons and sorting, compare by hand with `if` |
| `HashMap` / `HashSet` | Ch. 11, Ep. 3–4 | Use a `Vec` of tuples or `struct`s |
| `std::env::args` / `process::exit` / `eprintln!` | Ch. 11, Ep. 6 | Take input with the fixed input-reading boilerplate, and print messages with `println!` |
| File I/O with `std::fs` | Ch. 11, Ep. 9 | Put the data directly in the program, or read it from stdin |
| `async fn` / `.await` / `#[tokio::main]` | Ch. 12, Ep. 1 | Don't volunteer them earlier; if asked, say Chapter 12 teaches them formally |
| `Future` (the type's name and its laziness) | Ch. 12, Ep. 3 | In Ch. 12 Ep. 1–2, stick to the user's view: "`.await` waits for it" |
| `poll` / `Poll` / executors | Ch. 12, Ep. 6 | In Ep. 3–5 you may say a `Future` only advances when something drives it; don't unfold the polling machinery or the executor |
| `Waker` / `Task` / ready queue / reactor | Ch. 12, Ep. 10–14 | Don't front-run the low-level wakeup and I/O event notification story |
| `Pin` / `Unpin` / `pin!` | Ch. 12, Ep. 17–19 | Use only the book's fixed phrasing earlier; don't unfold self-reference and pinning |
| `tokio::spawn`'s `Send + 'static` | Ch. 12, Ep. 21 | If `spawn` appears earlier, treat it as "hand it to the runtime to run in the background" |
| `spawn_blocking` / `join!` / `select!` / channels / `Stream` / graceful shutdown | Ch. 12, Ep. 22–34 | Use only already-read hand-written versions or simplified phrasing before then |
