# `async` `Mutex`, `RwLock`, and `Notify`

## Goal of This Episode

Learn which kind of lock to use in an async program.

## Main Text

### Holding a Lock across an `.await`

```rust,compile_fail
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));

    let handle = tokio::spawn(async move {
        let mut guard = total.lock().expect("The lock is broken");
        tokio::time::sleep(Duration::from_millis(10)).await; // Still holding the lock
        *guard += 1;
    });
    handle.await.expect("The job failed");
}
```

The standard library's `MutexGuard` isn't `Send`, because some operating systems require a lock to be released by the same thread that took it. (It can have `Sync`, though: looking at it together is fine, but it can't be handed over. This is the exception mentioned in Chapter 10, Episode 3.) It crosses the `.await`, so the whole `Future` isn't `Send` and can't be given to `spawn`. (The guards of `RwLock` are the same.)

The compiler is actually doing you a big favor. Waiting while holding a lock means that during all that time, everyone who needs the lock has to wait along with you.

### The Usual Solution: Let Go Early

First finish what you need to do and release the lock, and only then go and wait:

```rust,editable
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));
    let shared = Arc::clone(&total);

    let handle = tokio::spawn(async move {
        {
            let mut guard = shared.lock().expect("The lock is broken");
            *guard += 1;
        } // Released here
        tokio::time::sleep(Duration::from_millis(10)).await;
    });

    handle.await.expect("The job failed");
    println!("{}", total.lock().expect("The lock is broken"));
}
```

So **there's absolutely nothing wrong with using the standard library's `Mutex` in `async`**, as long as you only hold it for a short time and don't cross an `.await`.

### If You Really Need To

Sometimes you do have to do async things while holding a lock. For example, the lock may protect a connection, and nobody else can be allowed to cut in between sending a request and receiving the response. Only then should you use `tokio::sync::Mutex`:

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));
    let shared = Arc::clone(&total);

    let handle = tokio::spawn(async move {
        let mut guard = shared.lock().await; // Gives up the thread while waiting for the lock
        tokio::time::sleep(Duration::from_millis(10)).await;
        *guard += 1;
    });

    handle.await.expect("The job failed");
    println!("{}", *total.lock().await);
}
```

Its `lock()` needs `.await`. It has no poisoning, so it doesn't return a `Result`. The price is that it's slower than the standard library's. The same applies to `tokio::sync::RwLock`, which uses `read().await` and `write().await`.

If you find that you really need an async lock, you can also consider the actor from Episode 25: have one `Task` dedicated to managing that connection.

### `Notify`: Just a Wake-up Call

Sometimes there's no data to pass along, and you just want to say "something has happened":

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use tokio::sync::Notify;

#[tokio::main]
async fn main() {
    let bell = Arc::new(Notify::new());
    let shared = Arc::clone(&bell);

    let waiter = tokio::spawn(async move {
        shared.notified().await;
        println!("Heard the bell");
    });

    println!("Pressing the doorbell");
    bell.notify_one();
    waiter.await.expect("The job failed");
}
```

If nobody is waiting yet when the bell is rung, `Notify` remembers it, and the next one who comes to wait passes immediately. But it **remembers at most one**, even if you press it ten times. So it can't be used to count things; it can only mean "go and see what has changed".

The real data usually goes in a `Mutex`, with a `notify_one()` after changing it. If you want to send the latest content along with it, `watch` is more convenient.

## Recap

- The standard library's guards can't cross an `.await`; usually, just let go early.
- Only use `tokio::sync::Mutex` when you need to wait while holding the lock.
- `Notify` is only a wake-up call. It carries no data, and remembers at most one.
