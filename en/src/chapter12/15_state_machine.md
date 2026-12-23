# The State Machine behind `async fn`

## Goal of This Episode

See what the compiler turns an `async fn` into.

## Main Text

There's one mystery left: why can an `async fn` leave when it's only halfway through, and continue from the same place next time?

It isn't because `.await` secretly starts a thread. The answer is that the compiler rewrites the whole function into a **state machine**: an `enum` that remembers "how far I've got".

```rust,ignore
async fn calculate(a: i32) -> i32 {
    Delay::new(Duration::from_millis(300)).await; // Stop 1
    let b = a + 1;
    Delay::new(Duration::from_millis(300)).await; // Stop 2
    b * 10
}
```

Two `.await`s cut the function into three sections. Where can the function be stopped?

- It hasn't started yet, and holds `a`.
- It's stopped at the first `.await`, and holds `a` and a `Delay` that isn't ready yet.
- It's stopped at the second `.await`, and holds `b` and a `Delay` that isn't ready yet. `a` won't be used again after this.
- It's already ended.

Each situation has different things to remember, and that's just what `enum`s are good at. Let's try writing it ourselves:

```rust
# use std::pin::Pin;
# use std::sync::Arc;
# use std::task::{Context, Poll, Wake, Waker};
# use std::thread::{self, Thread};
# use std::time::{Duration, Instant};
#
# struct Delay {
#     when: Instant,
#     started: bool,
# }
#
# impl Delay {
#     fn new(duration: Duration) -> Self {
#         Self { when: Instant::now() + duration, started: false }
#     }
# }
#
# impl Future for Delay {
#     type Output = ();
#
#     fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
#         let now = Instant::now();
#         if now >= self.when {
#             return Poll::Ready(());
#         }
#         if !self.started {
#             self.started = true;
#             let waker = cx.waker().clone();
#             let rest = self.when - now;
#             thread::spawn(move || {
#                 thread::sleep(rest);
#                 waker.wake();
#             });
#         }
#         Poll::Pending
#     }
# }
#
# struct ThreadWaker(Thread);
#
# impl Wake for ThreadWaker {
#     fn wake(self: Arc<Self>) {
#         self.0.unpark();
#     }
# }
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let waker = Waker::from(Arc::new(ThreadWaker(thread::current())));
#     let mut cx = Context::from_waker(&waker);
#
#     loop {
#         match future.as_mut().poll(&mut cx) {
#             Poll::Ready(value) => return value,
#             Poll::Pending => thread::park(),
#         }
#     }
# }
#
enum Calculate {
    Start { a: i32 },
    First { a: i32, delay: Delay },
    Second { b: i32, delay: Delay },
    Done,
}

impl Future for Calculate {
    type Output = i32;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<i32> {
        loop {
            match &mut *self {
                Calculate::Start { a } => {
                    let a = *a;
                    let delay = Delay::new(Duration::from_millis(300));
                    *self = Calculate::First { a, delay };
                }
                Calculate::First { a, delay } => {
                    if Pin::new(delay).poll(cx).is_pending() {
                        return Poll::Pending;
                    }
                    println!("Passed the first stop");
                    let b = *a + 1;
                    let delay = Delay::new(Duration::from_millis(300));
                    *self = Calculate::Second { b, delay };
                }
                Calculate::Second { b, delay } => {
                    if Pin::new(delay).poll(cx).is_pending() {
                        return Poll::Pending;
                    }
                    println!("Passed the second stop");
                    let result = *b * 10;
                    *self = Calculate::Done;
                    return Poll::Ready(result);
                }
                Calculate::Done => panic!("it's already complete and can't be polled again"),
            }
        }
    }
}

fn main() {
    println!("{}", block_on(Calculate::Start { a: 4 })); // 50
}
```

On each `poll`, `match` jumps straight to the state from last time. If the `Delay` inside isn't ready yet, it returns `Pending`. If it's ready, it switches to the next state and carries on from there thanks to the `loop`.

(`&mut *self` borrows a `&mut Calculate` out of the `Pin`, and `Pin::new(delay)` does the reverse, wrapping a `&mut Delay` into the `Pin<&mut Delay>` that `poll` needs. Ordinary types can go in and out like this, and Episode 18 explains why.)

"Continuing from the same place" isn't magic at all. The progress and the variables are simply stored in an `enum`. What the compiler really generates differs in the details, but this is the idea.

### It Explains What We Saw Earlier

- **Why doesn't calling an `async fn` run it?** Because that only creates the `Start` state.
- **Why does it panic when you `poll` it after it's complete?** Because there's no next step left to take.
- **Why does it use fewer resources than a thread?** Each thread needs a whole stack of its own. A state machine only stores "the variables still needed while it's stopped", which is often just tens to thousands of bytes.

### Variables That Cross an `.await`

Only variables that are **still used after** an `.await` need to be stored in the state machine. This will affect many things later on, including the `Pin` that comes next.

## Recap

- The compiler turns an `async fn` into a state machine, where each `.await` is a place it may stop.
- Variables that cross an `.await` are stored in the state machine.
- `poll` carries on from the current state until the next stop or the end.
