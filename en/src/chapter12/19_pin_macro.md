# `pin!`

## Goal of This Episode

Pin a `Future` without using the heap.

## Main Text

`Box::pin` has to put the `Future` on the heap, asking for a piece of memory each time. If the `Future` is only used within the current function, you can simply pin it on the stack with the standard library's `pin!` macro:

```rust,editable
use std::pin::pin;
use std::task::{Context, Poll, Waker};

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = pin!(future); // It used to be Box::pin(future)
    let mut cx = Context::from_waker(Waker::noop());

    loop {
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
            return value;
        }
    }
}

fn main() {
    println!("{}", block_on(async { 1 + 2 }));
}
```

What you get is a `Pin<&mut F>`, which is used in the same way as before.

### Why Is It Safe?

`pin!(future)` takes ownership of `future` and hides it in a place that you **have no name for**, giving you only a `Pin<&mut F>`. Since you can't touch the original variable, there's no way to move it. That's the difference from `Pin::new(&mut future)`.

### Why Does It Have to Be a Macro?

If it were written as a function:

```rust,ignore
fn pin<F>(future: F) -> Pin<&mut F> { ... }
```

`future` would be a local variable of this function and disappear as soon as the function ended, so the returned reference would be dangling. We came across this problem back in Chapter 4, Episode 10, and the compiler won't agree to it.

A macro is different. It's expanded into code right where you call it, so the value stays in **your** function.

### Which One Should You Use?

| | `pin!` | `Box::pin` |
|---|---|---|
| Where it's placed | The current function's stack | The heap |
| What you get | `Pin<&mut F>`, just a borrow | `Pin<Box<F>>`, which owns it |
| Can it be returned or stored? | No | Yes |

If it's only used within the function, choose `pin!`. To put it in a `Vec` or a `struct`, or to hand it to someone else, choose `Box::pin`.

## Recap

- `pin!` pins a value on the current stack, without asking for heap memory.
- It hides the original variable, so nobody can move it anymore.
- To pass it outside the function, use `Box::pin`.
