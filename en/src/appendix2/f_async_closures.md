# `async` Closures

## Goal of This Episode

Use `async || { ... }`, and see how it differs from an ordinary closure that returns an `async` block.

## Main Text

> Supplements the closures in Chapter 6 and async in Chapter 12.

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
fn main() {
    let greet = async |name: &str| {
        println!("Hi, {}", name);
    };

    block_on(async {
        greet("Ming").await;
        greet("Mei").await;
    });
}
```

(This uses the simplest `block_on`, from Chapter 12, Episode 6.)

With `async` in front of a closure, calling it gives you a `Future`, which only runs when you `.await` it, just like an `async fn`.

### Why Not Write `|| async { ... }`?

An ordinary closure can return an `async` block too, and you'll see this in a lot of older code. But it has a limitation:

```rust,compile_fail
fn main() {
    let mut count = 0;
    let mut add = || async {
        count += 1; // Error
    };
    let _future = add();
}
```

The closure ends as soon as it's been called, but the `Future` it returned only runs later, and it still needs the `count` in the closure at that time. An ordinary closure has no way to say "what I return borrows from me".

This is exactly the problem from the previous episode: the return type of `FnMut` is fixed, and can't change with each borrow.

So people often used to write `|| async move { ... }`, letting the `Future` simply take what it needs. But for a value that can't be `Copy`, such as a `String`, it's gone once it's been taken, so the closure can only be called once.

An `async` closure doesn't have this problem:

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
fn main() {
    let mut count = 0;
    let mut add = async || {
        count += 1;
        println!("Time number {}", count);
    };

    block_on(async {
        add().await;
        add().await;
    });
}
```

The `Future` from each call borrows the closure until it completes.

### The Three `AsyncFn` Siblings

Ordinary closures have `Fn`, `FnMut`, and `FnOnce`, and `async` closures have three counterparts:

| Ordinary closure | `async` closure | What it does to the environment |
|---|---|---|
| `Fn` | `AsyncFn` | Only reads |
| `FnMut` | `AsyncFnMut` | Makes changes |
| `FnOnce` | `AsyncFnOnce` | Takes things away, so it can only be called once |

To write a function that accepts an async job, do this:

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
async fn run_twice(job: impl AsyncFn(&str)) {
    job("the first time").await;
    job("the second time").await;
}

fn main() {
    let prefix = String::from("Running for ");
    block_on(run_twice(async |name| {
        println!("{}{}", prefix, name);
    }));
}
```

An ordinary `async fn` meets these conditions too, and can be passed in directly.

### What Does It Roughly Look Like Inside?

In Chapter 6, Episode 3, we thought of a closure as a `struct` that stores variables. An `async` closure is the same, except that the method for calling it returns a `Future`, and that `Future` can borrow from the `struct` itself. Simplified, it's roughly like this:

```rust,ignore
trait AsyncFnMut<Args> {
    type Output;
    type CallFuture<'a>: Future<Output = Self::Output>
    where
        Self: 'a;

    fn call_mut<'a>(&'a mut self, args: Args) -> Self::CallFuture<'a>;
}
```

`CallFuture<'a>` is the GAT from the previous episode.

### `async move`

`async move || { ... }` takes the variables outside into **the closure**, just like an ordinary `move` closure. The `Future` from each call still borrows the variables in the closure, so it can still be called many times.

## Recap

- `async |x| { ... }` creates an `async` closure, and calling it gives you a `Future`.
- Its `Future` can borrow the variables in the closure, which an ordinary closure returning an `async` block can't do.
- To accept an `async` closure, use `AsyncFn`, `AsyncFnMut`, or `AsyncFnOnce`.
