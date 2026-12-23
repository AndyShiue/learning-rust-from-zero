# `oneshot`, `watch`, and `broadcast`

## Goal of This Episode

Choose the channel that fits your needs.

## Main Text

Tokio has four kinds of channels. Besides `mpsc`, there are these three.

### `oneshot`: Sends Only Once

One sender, one receiver, and just one value. It's best for "please work something out, and tell me when you're done":

```rust,editable
# extern crate tokio;
#
use tokio::sync::{mpsc, oneshot};

struct Request {
    n: i32,
    reply: oneshot::Sender<i32>, // Send the answer here
}

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<Request>(8);

    tokio::spawn(async move {
        while let Some(request) = rx.recv().await {
            let _ = request.reply.send(request.n * 2); // No .await needed
        }
    });

    let (reply, answer) = oneshot::channel();
    tx.send(Request { n: 21, reply }).await.expect("Nobody is receiving");
    println!("{}", answer.await.expect("No reply"));
}
```

`send` takes `self`, so it can only be used once. The receiving end is itself a `Future`, so you just `.await` it. This example is the actor from the previous episode, with the return address included in the request.

### `watch`: Only the Latest Matters

It's like a notice board that always shows only **the latest** content. It suits things like settings and states:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = watch::channel("preparing");
    println!("At first: {}", *rx.borrow());

    tokio::spawn(async move {
        for state in ["running", "almost done", "complete"] {
            tokio::time::sleep(Duration::from_millis(100)).await;
            let _ = tx.send(state);
        }
    });

    while rx.changed().await.is_ok() {
        println!("Updated: {}", *rx.borrow_and_update());
    }
}
```

`changed().await` waits until the content is updated, and then you read it. If you don't look fast enough, you **simply miss** what was in between, and only see the last one. There can be many receivers; add more with `rx.clone()`.

### `broadcast`: Everyone Receives Every Message

It's like a radio station, where every listener hears everything:

```rust,editable
# extern crate tokio;
#
use tokio::sync::broadcast;

#[tokio::main]
async fn main() {
    let (tx, mut a) = broadcast::channel(16);
    let mut b = tx.subscribe();

    tx.send("Time for the meeting").expect("Nobody is listening");
    tx.send("Time for lunch").expect("Nobody is listening");

    println!("a: {}", a.recv().await.expect("Failed to receive"));
    println!("a: {}", a.recv().await.expect("Failed to receive"));
    println!("b: {}", b.recv().await.expect("Failed to receive"));
}
```

- Everyone receives a `clone`, so the message type must be able to `clone`.
- You only hear messages sent **after you subscribe**.
- Everyone has their own progress. If someone is too slow and falls behind by more than the capacity, the oldest messages are thrown away. In that case, `recv` returns a `Lagged(n)` error, telling you how many you missed, and you can go on receiving afterwards.

### How to Choose

| | Senders | Receivers | What's received |
|---|---|---|---|
| `mpsc` | Many | One | Each message is processed once |
| `oneshot` | One | One | Just one value |
| `watch` | Many | Many | Only the latest value |
| `broadcast` | Many | Many | Everyone receives every message |

## Recap

- `oneshot`: reply with one result.
- `watch`: publish the latest state; changes in between may be missed.
- `broadcast`: everyone receives every message; if you're too slow, you get `Lagged`.
