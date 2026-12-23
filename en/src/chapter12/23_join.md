# `join!`

## Goal of This Episode

Wait for several things at the same time, and continue only when all of them are complete.

## Main Text

```rust,editable
# extern crate tokio;
#
use std::time::{Duration, Instant};
use tokio::time::sleep;

async fn load_name() -> String {
    sleep(Duration::from_millis(300)).await;
    String::from("Ming")
}

async fn load_score() -> i32 {
    sleep(Duration::from_millis(200)).await;
    95
}

#[tokio::main]
async fn main() {
    let start = Instant::now();
    let (name, score) = tokio::join!(load_name(), load_score());
    println!("{}: {} points", name, score);
    println!("It took about {} milliseconds", start.elapsed().as_millis());
}
```

The result is a tuple, in the same order as you wrote it. It takes about 300 milliseconds in total, not 500. You don't need to write `.await` inside it yourself.

This is the `JoinAll` from Episode 9, with two improvements: each `Future` can return a **different type**, and no `Box` is needed.

If they all return a `Result`, you can use `try_join!`, which ends as soon as any of them fails and returns that error.

### How Is It Different from `spawn`?

| | `join!` | `spawn` |
|---|---|---|
| Are they independent `Task`s? | No, they take turns within the current `Task` | Yes |
| Can they really be parallel? | No | Yes, they can be on different threads |
| Can they borrow local variables? | Yes | No, `'static` is needed |
| Is `Send` needed? | It doesn't require it itself | Yes |

Because they all take turns within the same `Task`, if one of them doesn't give way for a long time, the others get stuck with it.

Roughly speaking, if "I need these few results right now before I can continue", use `join!`. If "this is an independent job, let it run by itself", use `spawn`.

### Why Is It a Macro?

You can put two, three, or five `Future`s in a `join!`, all with different types, and the returned tuple changes accordingly. A function has a fixed number of parameters and can't do this, but a macro can generate code based on what you wrote.

If the number isn't known until run time, `join!` can't be used. We'll introduce `JoinSet` later.

## Recap

- `join!` waits for many `Future`s at the same time, and gives a tuple when all of them are complete.
- They take turns moving forward within the same `Task`, which isn't parallelism.
- `try_join!` ends at the first error.
