# `Semaphore` and Backpressure

## Goal of This Episode

Limit how many things happen at the same time.

## Main Text

If you have a thousand files to download and open a thousand connections all at once, the other side's server may not be able to take it, and may simply block you. We'd like **at most three at the same time**.

A `Semaphore` is like the number tags at the entrance of a parking lot: there are three in total, you need one to go in, and you give it back when you leave. When there are no tags left, you wait at the entrance.

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::Semaphore;

#[tokio::main]
async fn main() {
    let tickets = Arc::new(Semaphore::new(3));
    let mut handles = Vec::new();

    for i in 1..=9 {
        let tickets = Arc::clone(&tickets);
        handles.push(tokio::spawn(async move {
            let _ticket = tickets.acquire().await.expect("The semaphore is closed");
            println!("Downloading {}", i);
            tokio::time::sleep(Duration::from_millis(300)).await;
        })); // _ticket is given back automatically here
    }

    for handle in handles {
        handle.await.expect("The download failed");
    }
}
```

When you run it, you'll see them appear in groups of three.

`acquire().await` gets a **permit**. Like the guard of a lock, it's given back automatically when it goes out of scope. So the variable needs a name: `_ticket` is fine, but with just `_`, it's given back immediately, as if there were no limit. It's the same trap as with the guards in Chapter 10, Episode 12.

### Backpressure

There's an important idea behind this example. Imagine a production line where the person in front makes ten a second, and the person behind can only pack three a second. If the one in front pays no attention to the one behind, things pile up higher and higher until the warehouse bursts.

A better way is: **when the back can't keep up, make the front slow down**. This is called **backpressure**.

In a program, the bursting warehouse is memory. When designing a server, you should ask everywhere: "What happens if things come in faster than they're processed?" The answer should usually be "there's a limited capacity, and when it's full, the other side is asked to wait a moment".

`Semaphore` is one way to do it. The channel in the next episode can do the same.

## Recap

- A `Semaphore` limits how many things happen at the same time; you can only continue after getting a permit with `acquire().await`.
- The permit is given back automatically when it goes out of scope, so don't write `let _ = ...`.
- Backpressure: when the back can't keep up, make the front slow down.
