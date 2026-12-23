# Testing `async` Code

## Goal of This Episode

Write tests for async code, without really having to wait.

## Main Text

### `#[tokio::test]`

An ordinary `#[test]` can't go on an `async fn`, because nobody would run it. Use `#[tokio::test]` instead, which prepares a runtime:

```rust
# extern crate tokio;
#
async fn add_slowly(a: i32, b: i32) -> i32 {
    tokio::time::sleep(std::time::Duration::from_millis(10)).await;
    a + b
}

#[tokio::test]
async fn adds_two_numbers() {
    assert_eq!(add_slowly(1, 2).await, 3);
}
#
# fn main() {}
```

Everything else is the same as in Chapter 7, Episode 6, and you run it with `cargo test`.

### We Don't Really Want to Wait

Suppose there's a feature that "waits for 30 seconds after a failure and tries again". Do we have to wait for 30 seconds to test it? Besides, real time isn't very reliable: when the computer is busy, a test may fail for no apparent reason.

Tokio can **pause** time and use a fake clock. First turn this feature on:

```bash
cargo add tokio --dev --features full,test-util
```

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{Instant, sleep, timeout};

async fn retry_later() -> &'static str {
    sleep(Duration::from_secs(30)).await;
    "the second try succeeded"
}

#[tokio::test(start_paused = true)]
async fn waits_before_retry() {
    let start = Instant::now();
    assert_eq!(retry_later().await, "the second try succeeded");
    assert_eq!(start.elapsed(), Duration::from_secs(30));
}

#[tokio::test(start_paused = true)]
async fn gives_up_after_ten_seconds() {
    let result = timeout(Duration::from_secs(10), retry_later()).await;
    assert!(result.is_err());
}
#
# fn main() {}
```

Both tests complete in an instant.

Once time is paused, if all the `Task`s are waiting for timers and there's nothing else to do, Tokio **automatically fast-forwards the clock** to when the next timer expires. So the program believes that 30 seconds have really passed, and the result is exactly the same every time.

Note that this uses `tokio::time::Instant`. The standard library's `Instant` looks at the real time and isn't affected.

### Controlling the Clock Yourself

You can also do it by hand: `tokio::time::pause()` pauses, and `tokio::time::advance(duration).await` fast-forwards by some amount:

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{self, Instant};

#[tokio::test]
async fn moves_the_clock() {
    time::pause();
    let start = Instant::now();
    time::advance(Duration::from_secs(3600)).await;
    assert_eq!(start.elapsed(), Duration::from_secs(3600));
}
#
# fn main() {}
```

## Recap

- Test `async` code with `#[tokio::test]`.
- `start_paused = true` uses a fake clock, and waiting fast-forwards automatically, so you don't really have to wait.
- You need Tokio's `test-util` feature, and should use `tokio::time::Instant`.
