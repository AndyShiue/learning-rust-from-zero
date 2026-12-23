# `spawn_blocking`

## Goal of This Episode

Avoid getting the whole runtime stuck.

## Main Text

### An Iron Rule

`async` can look after many jobs because everyone gives up the thread at each `.await`. What if someone doesn't?

```rust,editable
# extern crate tokio;
#
use std::time::Duration;

fn slow() -> i32 {
    std::thread::sleep(Duration::from_millis(500)); // Pretend it's a long calculation
    42
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let beat = tokio::spawn(async {
        for i in 1..=5 {
            println!("Heartbeat {}", i);
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
    });

    tokio::time::sleep(Duration::from_millis(150)).await;
    println!("Starting the calculation");
    println!("Done: {}", slow());

    beat.await.expect("The heartbeat stopped");
}
```

During the half second of calculation, the heartbeat stops completely. There's no `.await` in `slow`, so it holds on to the thread and doesn't let go. With many threads, the symptoms are milder, but as soon as there are several jobs like this at the same time, the whole program still gets stuck.

So the iron rule is: **inside `async`, don't occupy a thread for a long time**. These things occupy it:

- Long calculations.
- `std::thread::sleep`; use `tokio::time::sleep(...).await` instead.
- File and network operations from the standard library; use `tokio::fs` and `tokio::net` instead.
- Libraries that don't support async, such as some database packages.

### Hand It to Dedicated Threads

If there's no async version, or if it simply takes a long time to calculate, hand it to `spawn_blocking`:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;

fn slow() -> i32 {
    std::thread::sleep(Duration::from_millis(500));
    42
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let beat = tokio::spawn(async {
        for i in 1..=5 {
            println!("Heartbeat {}", i);
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
    });

    tokio::time::sleep(Duration::from_millis(150)).await;
    println!("Starting the calculation");
    let answer = tokio::task::spawn_blocking(slow).await.expect("The calculation failed");
    println!("Done: {}", answer);

    beat.await.expect("The heartbeat stopped");
}
```

Tokio keeps a separate group of **threads that are allowed to get stuck**. `spawn_blocking` gives the closure to them, and you only have to `.await` the result, so the heartbeat isn't interrupted.

### Why Not Use `std::thread::spawn`?

You could start a thread, but `join()` stops and waits when you get the result, and you'd be stuck again. The result of `spawn_blocking` can be `.await`ed, because the `Waker` has already been connected for you.

For a job that **keeps running from beginning to end**, though, such as a loop that never ends, you should use `std::thread::spawn`. The number of threads for `spawn_blocking` is limited, and if you keep one without giving it back, others have none to use.

## Recap

- Inside `async`, don't occupy a thread for a long time.
- Hand long calculations, and operations without an async version, to `spawn_blocking`.
- For jobs that never end, use `std::thread::spawn`.
