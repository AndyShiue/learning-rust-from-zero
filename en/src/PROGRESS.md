# From Which Episode Each Piece of Syntax Can Be Used

> This is reference material for the AI tutor. See `GUIDE.md` for how to use it.

The numbers are the same as in the table of contents: 5.8 is Chapter 5, Episode 8, 9.x is Appendix I, and 13.x is Appendix II. Something counts as learned once the reader has finished that episode. For anything not in these tables, check `SUMMARY.md` and the main text.

## What Readers Know after Each Chapter

| After | The main things they have learned |
|---|---|
| Chapter 1 | Variables, arithmetic, `if`, loops, copied code for input |
| Chapter 2 | Functions, recursion, tuples, arrays, slices |
| Chapter 3 | `struct`s, `enum`s, `match`, and all kinds of patterns |
| Chapter 4 | Ownership, moves, `Clone` / `Copy`, borrowing, `String`, `Vec`, simple `trait`s |
| Chapter 5 | Generics, `Option`, `Result`, `?`, `trait` bounds, lifetimes, `Box`, `Rc`, `RefCell` |
| Chapter 6 | Closures, iterators and their methods |
| Chapter 7 | Cargo, modules, visibility, tests, documentation |
| Chapter 8 | Sorting, `HashMap`, string methods, paths, the command line, files |
| Appendix I | Odds and ends for Part I, such as formatting, `let` chains, `Weak` |
| Chapter 10 | Threads, `Send` / `Sync`, `Arc`, `Mutex`, channels |
| Chapter 11 | `dyn`, operators, `as`, macros, `unsafe`, `static` |
| Chapter 12 | `async`, writing an executor and a reactor by hand, `Pin`, the tools in Tokio |
| Appendix II | Less common lifetime and type features |

## Part I

| Syntax | Available from | What to do before that |
|---|---|---|
| Your own functions | 2.6 | Write everything in `main` |
| `{:?}` | 2.5 | Print things one by one with `{}` |
| Arrays, slices, `&str` parameters | 2.11–2.15 | Use a few variables |
| `struct`s and methods | 3.1–3.3 | Use tuples and functions |
| `enum`s and `match` | 3.7–3.8 | Use `if` / `else if` |
| `if let`, `while let`, `let else` | 3.28–3.30 | Use `match` |
| `String::from`, `format!`, `push_str` | 4.3 | Use strings written in quotes |
| `trait`, `impl … for …`, `#[derive]` | 4.5 | Write ordinary methods; use `{:?}` only on built-in types |
| `.clone()` | 4.6 | Create a new one |
| What `&` and `&mut` mean | 4.8–4.10 | They only appear in copied code and slices, unexplained |
| `&self`, `&mut self` | 4.11 | Methods take `self`, called only once on each value |
| `Vec`, `vec!`, `.len()`, indexing a `Vec` | 4.13 | Use arrays, and write the length as a number |
| `for x in &v` | 4.14 | `for x in v` |
| Generics `<T>` | 5.1 | Write it for one type |
| `Option`, `Some`, `None` | 5.8 | Define an `enum`, or use a `bool` |
| `.expect()`, `.unwrap_or()`, `.is_some()` on `Option` | 5.9 | Use `match` |
| `Result`, `Ok`, `Err` | 5.10 | End the program with `.expect("message")` |
| `?` | 5.11 | Use `match` with `return` |
| Bounds such as `T: Display` | 5.13 | Avoid generic functions that need a bound |
| `use` | 5.14 | Write the full path |
| `impl Display`, `.to_string()` | 5.15 | Use `{:?}` or `format!` |
| `impl Trait` | 5.17 | Use generics |
| `From`, `.into()` | 5.19 | Write a function that converts |
| Lifetimes `'a` | 5.23 | Return owned values, such as `String` |
| `Box`, `Rc` | 5.28, 5.29 | Avoid designs that need sharing |
| `Cell`, `RefCell` | 5.31, 5.32 | Use `&mut` |
| Closures | 6.2 | Use ordinary functions |
| `.map()`, `.and_then()`, `.map_err()`, `.ok_or()` on `Option` / `Result` | 6.7 | Use `match` (`.map()` is available from 6.2) |
| `.iter()`, `.next()`, implementing `Iterator` | 6.8 | Use `for` |
| `.collect()` | 6.11 | Use `for` with `push` |
| `.sum()`, `.count()`, `.max()`, `.any()`, `.find()`, `.fold()` | 6.12 | Work it out with `for` |
| `.zip()`, `.enumerate()`, `.take()`, `.skip()`, `.step_by()` | 6.13 | Count with a separate variable |
| `.map()`, `.filter()`, `.rev()` on iterators | 6.14 | Use `if` inside `for` |
| Modules with `mod`, multiple files | 7.2–7.3 | Keep everything in one file |
| `#[test]`, `assert_eq!`, `assert!`, `panic!` | 7.6 | Look at the result with `cargo run` |
| `.sort_by_key()`, `.sort_by()`, `Ordering` | 8.1 | `.sort()` is available from 5.22 |
| `HashMap`, `HashSet` | 8.2, 8.3 | Use a `Vec` of tuples |
| String methods such as `.split()`, `.lines()`, `.contains()` | 8.5 | Avoid them; `.chars()` is available from 4.8 |
| Command-line arguments, `eprintln!`, `process::exit` | 8.8 | Read from the keyboard, and use `println!` |
| Reading and writing files | 8.9 | Write the data directly in the program |
| `{name}`, `{:.2}`, `{:>5}` | 9.5 | Use `{}` in order |
| `todo!`, `unimplemented!`, `unreachable!` | 9.9 | Use `panic!` |
| `if let … && …` | 9.10 | Use two nested `if`s, or `let else` |
| `Weak` | 9.11 | Avoid designs that point back and forth |

## Part II

For readers of Part I, none of these has been taught yet. The ones that slip in most easily are `as`, `dyn`, and `static`.

| Syntax | Available from |
|---|---|
| `thread::spawn`, `thread::sleep`, `Duration` | 10.2 |
| `Arc` | 10.6 |
| Atomic types such as `AtomicI32` | 10.7 |
| `Mutex`, `RwLock` | 10.8, 10.9 |
| `mpsc` in the standard library | 10.11 |
| `thread::scope` | 10.13 |
| `dyn Trait` | 11.1 |
| The `Error` `trait`, `Box<dyn Error>` | 11.3 |
| `const fn`, `const` generics | 11.4, 11.6 |
| Operators such as `+` and `-` for your own types | 11.8 |
| `as` | 11.9 |
| `macro_rules!` | 11.13 |
| `thiserror`, `anyhow` | 11.15 |
| `unsafe` | 11.16 |
| `static`, `LazyLock` | 11.17, 11.18 |
| `async`, `.await`, `#[tokio::main]`, `tokio::spawn` | 12.1 |
| Implementing `Future` yourself | 12.6 |
| `Waker` | 12.10 |
| `Pin` | 12.17 |
| `tokio::join!` | 12.23 |
| `Semaphore`, Tokio's `mpsc`, `oneshot`, `watch`, `broadcast` | 12.24–12.26 |
| `select!` | 12.28 |
| Tokio's `Mutex`, `RwLock`, `Notify` | 12.29 |
| `Stream` | 12.30 |
| `JoinSet` | 12.31 |
| `'a: 'b`, `for<'a>` | 13.1, 13.2 |
| `PhantomData`, GATs, `async` closures, `use<>` | 13.4–13.7 |

## Not Taught in the Tutorial

These are common, but the main text doesn't introduce them. Avoid them if you can, and explain them first if you can't:

- `matches!` (it only appears in the optional project)
- `mem::take`, `mem::replace`
- `.windows()`, `.chunks()`, `.position()`, `.nth()`, `.take_while()`, `.cloned()`
- `.unwrap_or_default()`, `.as_deref()`
- Math methods such as `.pow()`, `.abs()`, `.sqrt()`, and `checked_add`
- Implementing `FromStr` yourself

## Where the Copied Code Is Explained

| Part | Explained in |
|---|---|
| `String::new()`, `&mut input` | 4.13 |
| `::<i32>` | 5.4 |
| `.expect("message")` | 5.9, 5.10 |
| `std::io::stdin()` and reading input as a whole | 8.9 |
