# `async fn` Returns a `Future`

## Goal of This Episode

Learn that when you call an `async fn`, what's inside hasn't actually started running.

## Main Text

Take a guess at what this prints:

```rust,editable
# extern crate tokio;
#
async fn make_coffee() -> String {
    println!("Starting to make coffee");
    String::from("latte")
}

#[tokio::main]
async fn main() {
    println!("About to order");
    let order = make_coffee(); // No .await
    println!("The order is in");
    let coffee = order.await;
    println!("Got a {}", coffee);
}
```

"The order is in" appears **before** "Starting to make coffee". The line `make_coffee()` didn't even run its first `println!`.

### What You Get Is a Plan

Calling an `async fn` doesn't run its body. Instead, you get a **`Future`**, which describes "what to do later, and what you'll get when it's done".

You can think of the signature like this:

```rust,ignore
async fn make_coffee() -> String

// Is roughly the same as
fn make_coffee() -> impl Future<Output = String>
```

The type of `order` isn't `String`, but a `Future` that gives a `String` when it completes. If you use `order` directly as a string, the compiler will tell you that the type is wrong.

### `Future`s Are Lazy

The iterators in Chapter 6, Episode 15 are like this too: when you call `map`, nothing happens, and the work only starts when someone comes to take the items. A `Future` is just as **lazy**: it only moves forward when someone pushes it.

The most common way to push it is `.await`. If nobody pushes it, it never runs:

```rust,editable
# extern crate tokio;
#
async fn save() {
    println!("Saved");
}

#[tokio::main]
async fn main() {
    save(); // Forgot the .await; the compiler warns you
    println!("The end");
}
```

"Saved" never appears. If you throw it away directly like this, the compiler reminds you. But if you first store it in a variable with `let f = save();` and then forget about it, the warning may say something different, while the result is the same: it didn't run.

So when an async program "doesn't seem to be doing anything", first check whether you forgot an `.await`.

In some languages, an async function starts running in the background by itself as soon as it's called. Rust doesn't do that. The advantage is that there's no hidden cost, and whether it runs and when it runs are entirely up to you.

## Recap

- Calling an `async fn` gives you a `Future`, and its body hasn't run yet.
- A `Future` is lazy, and only moves forward when it's pushed by `.await` or in some other way.
- When a program doesn't seem to be doing anything, first check for a forgotten `.await`.
