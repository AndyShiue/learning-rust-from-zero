# `mpsc`

## Goal of This Episode

Pass messages between `Task`s.

## Main Text

We used the standard library's channel in Chapter 10, Episode 11. Tokio has its own version, which gives up the thread while waiting:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(2); // Holds at most 2

    tokio::spawn(async move {
        for i in 1..=5 {
            tx.send(i).await.expect("Nobody is receiving");
            println!("Put in {}", i);
        }
    }); // tx is gone here

    while let Some(n) = rx.recv().await {
        println!("      Processing {}", n);
        tokio::time::sleep(Duration::from_millis(200)).await;
    }
    println!("Everything has been processed");
}
```

- `tx` can be `clone`d to let many `Task`s send together. There's only one `rx`.
- `recv().await` returns an `Option`. Once every `tx` is gone and the remaining messages have all been taken, you get `None`, and the loop ends naturally.

### Why Does `send` Need `.await` Too?

Because it **may have to wait**. When creating the channel, we said it holds at most 2, so when it's full, `send` waits until there's a free place. You can see that the first few go in very quickly, and after that, it has to match the speed of the processing.

This is the backpressure from the previous episode: when the one processing is slow, the one putting things in slows down too, and memory doesn't grow without limit.

Tokio also has `unbounded_channel`, which has no limit. Its `send` doesn't need `.await`, but you don't get this protection either. Unless you're sure that the number won't get out of control, one with a limit is safer.

### A Common Structure

One `Task` is dedicated to managing some data, and everyone else sends it requests through a channel. The data has only one owner, so no lock is needed at all. This design is common in async programs, and is called an **actor**.

## Recap

- `tokio::sync::mpsc::channel(capacity)` creates a channel with a limit.
- When it's full, `send().await` waits, which creates backpressure.
- Once every `tx` is gone and all the messages have been taken, `recv` returns `None`.
