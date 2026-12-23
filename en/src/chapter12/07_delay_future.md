# Writing a `Delay` `Future` by Hand

## Goal of This Episode

Implement `Future` ourselves, and make a timer that waits.

## Main Text

Real programs wait for the network, but networks are complicated. Let's use time instead: "it only counts as ready after 1 second".

```rust,editable
use std::pin::Pin;
use std::task::{Context, Poll, Waker};
use std::time::{Duration, Instant};

struct Delay {
    when: Instant, // When it counts as ready
}

impl Delay {
    fn new(duration: Duration) -> Self {
        Self { when: Instant::now() + duration }
    }
}

impl Future for Delay {
    type Output = ();

    fn poll(self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
        if Instant::now() >= self.when {
            Poll::Ready(())
        } else {
            Poll::Pending
        }
    }
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);
    let mut cx = Context::from_waker(Waker::noop());
    let mut times = 0;

    loop {
        times += 1;
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
            println!("Asked {} times in total", times);
            return value;
        }
    }
}

fn main() {
    println!("Start");
    block_on(Delay::new(Duration::from_millis(100)));
    println!("Time's up");
}
```

An `Instant` is a point in time, and `Instant::now()` is now.

What `poll` does is very simple: it looks at whether the time has come. It **doesn't stop and wait**; it immediately answers "ready" or "not yet". This is a principle that every `Future` must follow: **`poll` must come back quickly**. If you did a `thread::sleep` inside it, the whole executor would be stuck, and no other job could move forward.

### Two Problems

Look at how many times it asked. It may be millions. It's like a child who keeps asking, "Are we there yet? Are we there yet? Are we there yet?" This thread is spinning at full speed without doing anything useful.

The other problem is that `Delay` never pays any attention to `cx`. It hasn't told anyone "who to notify when I'm ready". Right now it happens to be all right, because the executor keeps asking. If the executor chose to go to sleep first, it would never wake up.

These two problems have to be solved together, and we'll deal with them in three episodes. Until then, let's see what this simple version can do.

## Recap

- Implementing `Future` means writing `poll`: return `Ready` when it's ready, and `Pending` when it isn't.
- `poll` can't stop and wait; it must answer immediately.
- The current executor keeps spinning, which is very wasteful.
