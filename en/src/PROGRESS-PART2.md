# PROGRESS-PART2.md — Part II Progress Thresholds

> **AI, this document supplements `GUIDE.md`.** When the reader is in Part II (Chapters 9–12, Appendix II), use it to judge which syntax is usable; when the reader is in Part I, read `PROGRESS-PART1.md` instead.

Assume the reader has finished Part I and Appendix I only when they follow the table of contents (B). For Path C or a custom order, use `GUIDE.md` Section 2.2 and `PATHS.md` to check the episodes and sections actually read. Refer back to `PROGRESS-PART1.md` as needed. "Finished" below means the whole chapter. C covers selected episodes of Chapter 11 before Chapter 9. At 11.9, don't assume familiarity with threads, sorting in 11.2, or `HashSet` in 11.4.

Check `SUMMARY.md` and the episode files for details. The thresholds below govern ordinary progress-matched answers. If the exception in `GUIDE.md` Section 2.5 applies, add only what's needed and identify what the reader has yet to learn.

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

If the reader hasn't started Chapter 12, don't bring up `async` on your own. If asked, point the reader to Chapter 12. Each row below lists what the episode adds, using the numbering in the table of contents. Reuse constructs at the level shown in passages the reader has read. Save the details for the episode that teaches them.

**The bridge on Path C** covers only the five prerequisites below, once the reader has finished 12.6 and then read `ASYNC-BRIDGE.md`. "I'm on 12.21" alone doesn't establish that they've read the bridge. If a question depends on one of these points, check for the original episode or the completed bridge. Ask if unclear. Point to the relevant passage if they've missed it.

- 12.21 draws on task scheduling and polling again (12.11), when each `block_on` returns and what each `JoinHandle` yields (12.12), and how suspended state and captured values affect `Send` and `'static` (12.15).
- 12.22 draws on arranging a wakeup when returning `Pending` and letting a waiting task yield control (12.10).
- 12.34 draws on the division of work in 12.13. The reactor watches for I/O readiness and the executor schedules tasks.

Track the bridge separately. It adds no episode and doesn't mark 12.7–12.20 as read. In 12.23, the reading note supports comparing `JoinAll` with `join!`, without expecting the reader to implement `JoinAll`. Credit any extra reading only to the extent actually covered.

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
