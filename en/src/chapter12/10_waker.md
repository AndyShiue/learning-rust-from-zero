# Waking the Executor with `Thread`s and `Waker`s

## Goal of This Episode

Let the executor sleep when there's nothing to do, and be woken up when there is.

## Main Text

Now let's solve the "Are we there yet? Are we there yet?" problem. A better way is: "**Wake me up when we're there.**"

That's the **`Waker`** inside `Context`. The agreement goes like this:

- When the executor calls `poll`, it hands you a `Waker` inside `cx`.
- If you're going to return `Pending`, you must first arrange that when the time comes, **someone will call `waker.wake()`**.
- When the executor is notified, it comes and `poll`s again.

### An Executor That Can Sleep

The standard library lets a thread sleep until it's woken up: `thread::park()` goes to sleep, and `some_thread.unpark()` wakes it up. So "notifying" is just `unpark`:

```rust,ignore
struct ThreadWaker(Thread); // Which thread to wake up

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}
```

If you implement the `trait` called `Wake` and wrap the value in an `Arc`, you can convert it into a `Waker`.

### A `Delay` That Notifies

`Delay` needs someone to call `wake` when the time is up. The simplest way is to start a thread that keeps time for it:

```rust,editable
use std::pin::Pin;
use std::sync::Arc;
use std::task::{Context, Poll, Wake, Waker};
use std::thread::{self, Thread};
use std::time::{Duration, Instant};

struct ThreadWaker(Thread);

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);
    let waker = Waker::from(Arc::new(ThreadWaker(thread::current()))); // The one to wake up is the current thread
    let mut cx = Context::from_waker(&waker);

    loop {
        println!("(polling once)");
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(value) => return value,
            Poll::Pending => thread::park(), // Sleep until someone wakes us up
        }
    }
}

struct Delay {
    when: Instant,
    started: bool, // Whether the timing thread has been started
}

impl Delay {
    fn new(duration: Duration) -> Self {
        Self { when: Instant::now() + duration, started: false }
    }
}

impl Future for Delay {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
        let now = Instant::now();
        if now >= self.when {
            return Poll::Ready(());
        }
        if !self.started {
            self.started = true;
            let waker = cx.waker().clone();
            let rest = self.when - now;
            thread::spawn(move || {
                thread::sleep(rest);
                waker.wake(); // Time's up, notify
            });
        }
        Poll::Pending
    }
}

fn main() {
    block_on(async {
        Delay::new(Duration::from_millis(500)).await;
        println!("The first one is ready");
        Delay::new(Duration::from_millis(500)).await;
        println!("The second one is ready");
    });
}
```

The number of `poll`s has gone from millions down to about three. When there's nothing to do, this thread is really asleep, and doesn't use the processor at all.

### What If It's Woken Up before It Falls Asleep?

What if `wake` happens right after `Pending` is returned, but before `park`? Would the call go unheard, so that it sleeps forever?

No. `unpark` leaves behind a "pass". When `park` sees that there's a pass, it just takes it and doesn't sleep. So it doesn't matter if they happen in the opposite order.

Also, `park` occasionally wakes up by itself. That's all right, because our loop asks again and goes back to sleep if it's not ready yet. A few extra `poll`s are always safe; they only waste a little effort.

### Two Rules

Those who write a `Future` and those who write an executor must both follow these:

1. **Before returning `Pending`, always arrange for someone to call `wake`.** If you forget, the program gets stuck forever, without any error message. If each `poll` gives you a different `Waker`, use the **latest** one.
2. **After returning `Ready`, it can't be `poll`ed again.**

Our `Delay` is actually cutting a corner: it only remembers the `Waker` it got the first time. Our current executor gives the same one every time, so there's no problem. A proper program should update it on every `poll`, and we'll do so in Episode 14.

### There's Still One Waste

Every `Delay` starts a thread to keep time, so waiting for ten thousand of them needs ten thousand threads. Aren't we back where we started? Yes, this is only a temporary solution. Later, we'll use **one** thread to watch over all the waiting at the same time.

## Recap

- A `Waker` is a notification tool, and calling `wake()` means "you can come and `poll` again now".
- When the executor receives `Pending`, it sleeps with `park`, and continues when it's woken up by `unpark`.
- Before returning `Pending`, always arrange who will call the latest `Waker`.
