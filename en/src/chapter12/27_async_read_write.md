# `AsyncRead` and `AsyncWrite`

## Goal of This Episode

Get to know async reading and writing, and "cancellation".

## Main Text

### Async Reading and Writing

The standard library has `Read` and `Write`, and Tokio's counterparts are `AsyncRead` and `AsyncWrite`. The core methods inside are `poll_read` and `poll_write`, which are a lot like the `Read` we wrote ourselves.

You don't normally call them directly, but use the convenient methods provided by `AsyncReadExt` and `AsyncWriteExt`:

```rust,editable
# extern crate tokio;
#
use tokio::io::{AsyncReadExt, AsyncWriteExt};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    // Create two connected endpoints in memory, which are used just like a network connection
    let (mut a, mut b) = tokio::io::duplex(64);

    a.write_all(b"hello world").await?; // The b in front means that this is a row of bytes

    let mut first = [0; 5];
    b.read_exact(&mut first).await?; // Must fill exactly 5
    println!("{}", String::from_utf8_lossy(&first));

    let mut rest = [0; 64];
    let n = b.read(&mut rest).await?; // Takes however many it can read
    println!("{:?}", String::from_utf8_lossy(&rest[..n]));
    Ok(())
}
```

- `read`: reads once, and returns how many bytes were read. It **doesn't guarantee to fill the array**, and returning 0 means that it's over.
- `read_exact`: keeps reading until it's full.
- `write_all`: keeps writing until everything has been written.

Data arrives over a network in sections. The other side may send 100 bytes at once, and you may receive them in two goes of 30 and 70. So when you need a fixed length, use `read_exact`.

### `drop` Means Cancellation

A `Future` only moves forward when someone `poll`s it. What if we stop `poll`ing it, and just throw it away? Then it stops there and never continues, which means that it's been **cancelled**:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{sleep, timeout};

struct Desk;

impl Drop for Desk {
    fn drop(&mut self) {
        println!("Tidying up the desk");
    }
}

async fn work() {
    let _desk = Desk;
    println!("Starting work");
    sleep(Duration::from_secs(10)).await;
    println!("Work complete"); // Never gets here
}

#[tokio::main]
async fn main() {
    match timeout(Duration::from_millis(200), work()).await {
        Ok(()) => println!("Finished on time"),
        Err(_) => println!("Waited too long, giving up"),
    }
}
```

When the time is up, `timeout` drops the `Future` inside. `work` is stopped at the `sleep` line, and nothing after that runs. But the local variables are still `drop`ped as usual, and everything that needs cleaning up is cleaned up.

This is a very convenient ability of async. Threads can't do it: there's no way to safely stop a running thread from the outside.

Note that what's dropped here is the `Future`. As Episode 21 said, dropping the `JoinHandle` of a `tokio::spawn` doesn't cancel the job.

### Cancelled at the Worst Moment

Cancellation only happens at an `.await`, but it may be **any** `.await`. Imagine that `read_exact` is to read 100 bytes, has already read 30, and is cancelled at this moment:

- Those 30 bytes have already been taken out of the connection and put into your array, and won't be sent a second time.
- The progress "30 have been read" is stored in the `Future` of `read_exact` and disappears along with it, so you don't know how many bytes in the array are valid.

If you call `read_exact` again, it starts reading from number 31, and the whole content is out of place.

So we say that `read_exact` **isn't cancellation safe**. The same goes for `write_all`, because you don't know how far the writing got. `read`, on the other hand, is safe: either it reads some data and tells you so, or it doesn't take anything. `recv` on `mpsc` is safe too.

If you aren't sure, Tokio's documentation has a "Cancel safety" section. `select!` in the next episode often cancels others, so that's when you need to pay special attention.

## Recap

- `read` doesn't guarantee to fill the array; use `read_exact` when you need a fixed length, and `write_all` to write everything.
- Dropping a `Future` cancels it, and local variables are cleaned up as usual.
- Operations that lose their progress when cancelled aren't cancellation safe, such as `read_exact` and `write_all`.
