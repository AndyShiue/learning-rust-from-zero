# `async` as an Effect

## Goal of This Episode

Understand `.await` through the familiar `?`.

## Main Text

Look at these two pieces of code:

```rust,ignore
let n = parse(text)?;       // Result<i32, E> → i32
let data = load(url).await; // Future<Output = Data> → Data
```

Both have a little tail at the end that takes out the value wrapped inside. What they want to express is very similar:

| | `?` | `.await` |
|---|---|---|
| The value is wrapped in | `Result` or `Option` | `Future` |
| Meaning | The value **may not exist** | The value **may not be ready yet** |
| When there's nothing to take | Leaves the function early | Pauses, and comes back later to continue |
| Only works in | Functions that return `Result` or `Option` | `async` functions |

"May fail" and "may have to wait" are both **effects** that influence the whole course of a calculation. The little tail lets you write things in the usual order and leaves the troublesome parts to the compiler.

### It's Contagious

`?` can only be used in a function that returns a `Result`. So when a function may fail, the functions that call it usually have to return a `Result` too, layer after layer upwards.

`.await` is the same, and can only be used inside `async`:

```rust,compile_fail
async fn load() -> i32 {
    42
}

fn show() {
    println!("{}", load().await); // Error: this isn't async
}

fn main() {
    show();
}
```

So `show` has to become an `async fn` too, and so does whatever calls `show`. Since there's something inside that needs to pause, the outside has to know how to handle a pause.

Then why doesn't the function need any mark for `?`, while `.await` requires you to write `async`? Because leaving early is easy: a `return` is enough. Pausing means that after leaving, you must be able to come back to the same place, with all the variables still there. An ordinary function can't do that. The compiler has to rewrite the whole function into a different form, and `async` tells it: "This function needs to be rewritten." You'll see what it looks like afterwards in Episode 15.

This isn't a bad thing. The signature alone tells you that a function **may wait**, just as a `Result` tells you that it may fail.

### Where Does It End?

A `Result` isn't passed outwards endlessly; some layer always handles it with a `match`. It's the same for a `Future`: at the outermost layer, someone has to actually run it until it completes:

| How it ends | `Result` | `Future` |
|---|---|---|
| Hand it to `main` | `fn main() -> Result<...>` | `#[tokio::main] async fn main()` |
| Handle it yourself | `match result { ... }` | `runtime.block_on(future)` |

```rust,editable
# extern crate tokio;
#
async fn load() -> i32 {
    42
}

fn main() {
    let runtime = tokio::runtime::Runtime::new().expect("Failed to start the runtime");
    let n = runtime.block_on(load()); // Stops here until load completes
    println!("{}", n);
}
```

`main` is an ordinary function. `block_on` takes a `Future`, pushes it until it completes, and then gives you the result. It's the door from the ordinary world into the async world.

`#[tokio::main]` simply writes these few lines for you.

## Recap

- `.await` is a lot like `?`: both take out a wrapped value, and let the compiler handle the troublesome situation.
- `.await` only works inside `async`, so `async` spreads all the way up.
- At the outermost layer, run it with `#[tokio::main]` or `block_on`.
