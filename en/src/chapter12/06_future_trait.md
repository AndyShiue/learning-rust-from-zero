# The `Future` `trait` and the Most Bare-bones Executor

## Goal of This Episode

Understand the definition of `Future`, and write `block_on` ourselves.

## Main Text

Starting from this episode, let's put Tokio aside for a while. We're going to make a small runtime of our own, to see what's really inside.

### The Definition of `Future`

```rust,ignore
trait Future {
    type Output;
    fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<Self::Output>;
}

enum Poll<T> {
    Ready(T), // It's ready, and this is the result
    Pending,  // Not ready yet
}
```

There's only one method, `poll`, which means "ask whether it's ready, and push it forward a little while you're at it". The `Iterator` in Chapter 6, Episode 8 uses `next` to get one item at a time, and a `Future` uses `poll` to move forward one step at a time.

- It returns `Ready(value)`: it's complete.
- It returns `Pending`: it's not ready yet, so come and ask again later.

There are two unfamiliar things in the signature. For now, just think of them like this:

- `Pin<&mut Self>`: a stricter kind of `&mut Self`. Episode 17 explains why.
- `Context`: holds "how to notify me when it's ready". We'll use it in Episode 10.

The `&self` and `&mut self` we normally write are really shorthand for `self: &Self` and `self: &mut Self`. You can write out the type of `self` yourself, but not just anything will do. It can only be one of these: `Self`, `&Self`, `&mut Self`, `Box<Self>`, `Rc<Self>`, `Arc<Self>`, or a pointer wrapped in `Pin`. `poll` says `self: Pin<&mut Self>`, so you have to have one of those before you can call it. In Episode 10, you'll also see `self: Arc<Self>`.

In other people's code, you'll see `Context` written as `Context<'_>`. The `'_` says "there's a reference hidden in here, and the compiler infers its lifetime". It means the same thing, so we leave it out.

### Who Calls `poll`?

`.await` calls `poll`, but `.await` is itself inside another `Future`. Going outwards layer by layer, the outermost one has to be pushed by an **executor**.

The simplest executor just keeps asking until it's ready:

```rust,editable
use std::task::{Context, Poll, Waker};

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);               // 1
    let mut cx = Context::from_waker(Waker::noop()); // 2

    loop {
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) { // 3
            return value;
        }
    }
}

async fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    let n = block_on(async {
        let x = add(1, 2).await;
        add(x, 10).await
    });
    println!("{}", n); // 13
}
```

There's no Tokio, and `async` and `.await` still work!

1. `Box::pin` puts the `Future` on the heap and gives a `Pin<Box<F>>`, which is the form that `poll` requires.
2. `Waker::noop()` is a notification tool that does nothing. We're going to keep asking, so we don't need anyone to notify us.
3. `as_mut()` borrows a `Pin<&mut F>` from the `Pin<Box<F>>`, so that we can call `poll` again and again.

Rust itself only needs to know the `trait` called `Future`, and how to arrange the running is left entirely to libraries. That's why we can write one ourselves.

### There's Actually No Waiting at All

In the example above, the very first `poll` gives `Ready`, because there's nothing inside that needs waiting for. In the next episode, we'll make a `Future` that really has to wait.

## Recap

- `Future` has only one method, `poll`, which returns `Ready(value)` or `Pending`.
- The executor is responsible for pushing the outermost `Future`.
- The simplest `block_on` just keeps calling `poll` in a loop until it's `Ready`.
