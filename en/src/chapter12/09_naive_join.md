# Writing join by Hand

## Goal of This Episode

Let many `Future`s move forward together.

## Main Text

Since each `Future` comes back immediately when it's `poll`ed, we can take turns `poll`ing each one. Let's write a `JoinAll`. It's a `Future` itself, and holds many `Future`s inside:

```rust
# use std::pin::Pin;
# use std::task::{Context, Poll, Waker};
# use std::time::{Duration, Instant};
#
# struct Delay {
#     when: Instant,
# }
#
# impl Delay {
#     fn new(duration: Duration) -> Self {
#         Self { when: Instant::now() + duration }
#     }
# }
#
# impl Future for Delay {
#     type Output = ();
#
#     fn poll(self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
#         if Instant::now() >= self.when {
#             Poll::Ready(())
#         } else {
#             Poll::Pending
#         }
#     }
# }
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
type BoxFuture = Pin<Box<dyn Future<Output = ()>>>;

struct JoinAll {
    futures: Vec<Option<BoxFuture>>, // Completed ones become None
}

impl Future for JoinAll {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
        let mut all_done = true;

        for slot in &mut self.futures {
            if let Some(future) = slot {
                if future.as_mut().poll(cx).is_ready() {
                    *slot = None; // It's complete, so it can't be polled again
                } else {
                    all_done = false;
                }
            }
        }

        if all_done { Poll::Ready(()) } else { Poll::Pending }
    }
}

async fn cook(name: &str, millis: u64) {
    println!("{}: start", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}: halfway", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}: done", name);
}

fn main() {
    let start = Instant::now();

    block_on(JoinAll {
        futures: vec![
            Some(Box::pin(cook("Rice", 300))),
            Some(Box::pin(cook("Eggs", 100))),
            Some(Box::pin(cook("Greens", 200))),
        ],
    });

    println!("It took {} milliseconds in total", start.elapsed().as_millis());
}
```

Waiting one by one would take 600 + 200 + 400 = 1200 milliseconds. Now it's done in about 600, which is how long the slowest one takes. And everything happens on **the same thread**.

(`is_ready()` checks whether a `Poll` is `Ready`, and `is_pending()` is the opposite. `start.elapsed()` is how much time has passed from `start` until now.)

### Understanding the Types

- The `Future`s produced by different `async fn`s all have different types, so to put them in the same `Vec`, we use the `dyn` from Chapter 11, Episode 1.
- `Pin<Box<dyn Future<Output = ()>>>` looks long. Read it from the inside out: some `Future` that gives `()` when it completes, placed in a `Box`, and held in place by a `Pin`. You'll see this type very often in async programs.

### Why Use `Option`?

`Future` has a rule: **after it returns `Ready`, you can't `poll` it again**. It's like something that's already been handed over and can't be handed over a second time, and some `Future`s simply panic. So we replace the completed ones with `None`, which also cleans them up.

### The Power of Composition

`JoinAll` has no idea what's being waited for inside, or how many times it will wait. All it does is ask "Are you ready?" And since `JoinAll` is a `Future` itself, it can be put into yet another `Future`, or simply be `.await`ed. All async tools are composed like this, layer by layer.

## Recap

- By taking turns `poll`ing many `Future`s, you can let them move forward together, even on a single thread.
- `Pin<Box<dyn Future<Output = T>>>` can hold any `Future` that produces a `T`.
- After it returns `Ready`, it can't be `poll`ed again.
