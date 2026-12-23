# `async` Recursion

## Goal of This Episode

Let an `async fn` call itself.

## Main Text

An ordinary function can be recursive, but writing an `async fn` that way directly fails:

```rust,compile_fail
async fn countdown(n: u32) {
    if n > 0 {
        println!("{}", n);
        countdown(n - 1).await; // Error
    }
}

fn main() {}
```

### The Size Can't Be Worked Out

Now that you know about state machines, you can see why. When `countdown` is stopped at the `.await`, it has to store the `Future` inside:

```rust,ignore
enum Countdown {
    Start { n: u32 },
    Waiting { inner: Countdown }, // Has itself inside itself
    Done,
}
```

It has itself inside, which has itself inside, which has... The compiler can't work out how big it is.

It doesn't help that it's certain to stop when the program runs. The size of a type has to be decided at compile time, when nobody knows yet how many layers of recursion there will be.

We've already seen this problem in Chapter 5, Episode 28, and the solution is the same: put a `Box` there, so that only a pointer is stored inside.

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
async fn countdown(n: u32) {
    if n > 0 {
        println!("{}", n);
        Box::pin(countdown(n - 1)).await;
    }
}

fn main() {
    block_on(countdown(3));
}
```

### Why `Box::pin` and Not `Box::new`?

`.await` needs a `Future` that has been pinned. The `Box<F>` you get from `Box::new` can only be `.await`ed if `F` is `Unpin`, and the `Future` of an `async fn` isn't. `Pin<Box<F>>` doesn't have this problem.

Every layer of recursion asks for a piece of memory. If you can change it into a loop, that's usually better.

---

That's the end of the low-level part. You've now seen `Future`, the executor, `Waker`, `Task`, the reactor, the state machine, and `Pin`. From here on, we return to Tokio and learn the tools that you'd really use every day, which is much easier.

## Recap

- Direct recursion in an `async fn` fails to compile, because the size of the state machine can't be worked out.
- Solve it with `Box::pin(itself(...)).await`.
