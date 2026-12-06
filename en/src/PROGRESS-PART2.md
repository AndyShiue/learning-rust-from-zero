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

## Chapter 12 by Episode

Before Chapter 12, don’t bring up `async` on your own. If asked, point the reader to Chapter 12. Each row below lists what the episode adds, using the numbering in the table of contents. If an earlier episode already showed a construct, you can reuse it and explain it at that level. Save the details for the episode that teaches them.

| Episode | What you can use or explain from this point on |
| --- | --- |
| 12.1 | `async fn`, `.await`, and `#[tokio::main]`. For now, describe `tokio::spawn` as handing work to the runtime to run in the background. |
| 12.2 | When to use `async`, concurrency, and parallelism. For the first two episodes, “`.await` waits for it” is enough. |
| 12.3 | The name `Future` and its laziness. In Episodes 3–5, explain that a `Future` needs something to drive it. Save the polling mechanism for Episode 6. |
| 12.4 | `async` as an effect, comparing `.await` with `?`. |
| 12.5 | `async` blocks. |
| 12.6 | The `Future` `trait`, `poll`, `Poll`, and a minimal executor. Treat `Pin<&mut Self>` as a restricted `&mut Self` for now. Reuse `Box::pin`, `.as_mut()`, and `Waker::noop()` as shown. |
| 12.7 | Writing a `Delay` that returns `Pending`. |
| 12.8 | Using `.await` on `Delay` to see suspension and resumption. |
| 12.9 | A hand-written `JoinAll` that drives multiple `Future`s concurrently. Tokio’s `join!` comes in Episode 23. |
| 12.10 | Waking the executor with `Thread` and `Waker`, and the two rules of `poll`. |
| 12.11 | `Task`, `spawn`, and the ready queue in the hand-written executor. |
| 12.12 | A hand-written `JoinHandle` you can `.await`. |
| 12.13 | `mio`, I/O event notifications, and the role of a reactor. |
| 12.14 | Building a reactor that connects I/O events to `Waker`s. |
| 12.15 | The state machine behind `async fn` and the locals it stores across `.await`. |
| 12.16 | Self-referential `Future`s and the risk of moving them. Explain why this episode’s `Pin::new` call fails to compile when the type doesn’t implement `Unpin`. |
| 12.17 | How `Pin` restricts moves and why `poll` takes `Pin<&mut Self>`. |
| 12.18 | How `Unpin` works and the bounds on `Pin::new` and `get_mut`. |
| 12.19 | Pinning a `Future` on the stack with `pin!`. |
| 12.20 | Recursion in `async fn` with `Box::pin`. |
| 12.21 | The `Send + 'static` bounds on `tokio::spawn`, Tokio’s `JoinHandle`, `block_on`, and runtime flavors. |
| 12.22 | Using `spawn_blocking` for blocking work. |
| 12.23 | Using `join!` to wait for all branches in one `Task`. |
| 12.24 | `Semaphore` and backpressure. |
| 12.25 | Tokio’s `mpsc` channel. Ch. 9, Ep. 11 covers the standard library’s `mpsc`. |
| 12.26 | `oneshot`, `watch`, and `broadcast`. |
| 12.27 | `AsyncRead`, `AsyncWrite`, cancellation, and cancellation safety. |
| 12.28 | Branch selection and cancellation with `select!`. |
| 12.29 | Tokio’s `Mutex`, `RwLock`, and `Notify`. |
| 12.30 | `Stream` and how to iterate over one. |
| 12.31 | `JoinSet` and `FuturesUnordered`. |
| 12.32 | Graceful shutdown, shutdown deadlines, and `CancellationToken`. |
| 12.33 | `#[tokio::test]` and virtual time. |
| 12.34 | Other runtimes and how to tell whether code depends on a specific runtime. |
