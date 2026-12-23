# Waiting for `Delay` with `.await`

## Goal of This Episode

Watch how an `async` program pauses, and how it continues from the same place.

## Main Text

You can use `.await` directly on the `Delay` we wrote too:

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
async fn cook() {
    println!("Put the water on");
    Delay::new(Duration::from_millis(500)).await;
    println!("The water is boiling, add the noodles");
    Delay::new(Duration::from_millis(500)).await;
    println!("The noodles are ready");
}

fn main() {
    block_on(cook());
}
```

(`Delay` and `block_on` are the same as in the previous episode, just hidden.)

### What Happened?

`block_on` keeps `poll`ing this `cook()`:

1. **The first `poll`**: it starts from the beginning, prints "Put the water on", and reaches the first `.await`. `Delay` says `Pending`, so `cook` returns `Pending` too.
2. **Many `poll`s after that**: it goes straight back to the first `.await` and asks `Delay` again. It's still `Pending`. **"Put the water on" isn't printed again.**
3. **Some `poll` half a second later**: `Delay` says `Ready`, so it continues, prints "The water is boiling", and gets to the second `.await`, which is `Pending` again.
4. And so on, until the last line, when `cook` returns `Ready(())`.

So `.await` roughly means this:

```ignore
Ask whether the Future inside is ready
    Ready   -> take the value and continue
    Not yet -> I return Pending too, and continue from here next time
```

An ordinary function runs to the end once it's called. An `async fn` can **leave when it's only halfway through, and continue from where it left off next time**, with all its variables still there. How is that done? We'll take it apart in Episode 15.

### It Finishes Waiting for One before the Next

The code above takes 1 second in total: it waits for 0.5 seconds first, and then for another 0.5 seconds. `.await`s run in order, and **don't automatically happen at the same time**. This is something beginners often misunderstand: using `async` doesn't mean that everything runs together.

If you want to wait for things together, you have to say so. That's what we'll do in the next episode.

## Recap

- At an `.await` that isn't ready yet, the whole `Future` returns `Pending`, and it continues from the same place next time.
- The variables and the progress are both kept.
- Consecutive `.await`s wait one by one, and aren't automatically concurrent.
