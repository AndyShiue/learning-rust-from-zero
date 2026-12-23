# `Stream`

## Goal of This Episode

Get to know the async version of iterators.

## Main Text

An `Iterator` gives one value at a time. If the next value will only **be there after a while**, such as a message in a chat room, you need the async version, called a **`Stream`**.

| | `Iterator` | `Stream` |
|---|---|---|
| Core method | `next(&mut self) -> Option<Item>` | `poll_next(...) -> Poll<Option<Item>>` |
| Getting the next one | `iter.next()` | `stream.next().await` |
| The end | `None` | `None` |

`Stream` isn't in the standard library yet, so you need to add another `crate`:

```bash
cargo add tokio-stream
```

There's a `-` in its name, which has to be written as an underscore in code: `tokio_stream`.

```rust,editable
# extern crate tokio;
# extern crate tokio_stream;
#
use std::pin::pin;
use std::time::Duration;
use tokio_stream::StreamExt;

#[tokio::main]
async fn main() {
    let numbers = tokio_stream::iter(1..=6)
        .filter(|n| n % 2 == 0)
        .map(|n| n * 10)
        .throttle(Duration::from_millis(200)); // At least 200 milliseconds between items

    let mut numbers = pin!(numbers);
    while let Some(n) = numbers.next().await {
        println!("{}", n);
    }
}
```

`filter`, `map`, and so on are the same as what we learned in Chapter 6, Episode 14, and are provided by the `trait` called `StreamExt`. `throttle` is something that only makes sense in async.

Because some `Stream`s aren't `Unpin`, you have to pin them with `pin!` before calling `next`. If the compiler complains that a `Stream` isn't `Unpin`, just add this line.

### You Can't Use `for`

A `for` loop only knows about `Iterator`, and there's nowhere in it to `.await`, so you have to use `while let`.

### A Channel Can Become a `Stream` Too

`tokio_stream::wrappers` has many wrappers that turn things like channels and timers into `Stream`s, so that you can process them with `map` and `filter`:

```rust,editable
# extern crate tokio;
# extern crate tokio_stream;
#
use tokio::sync::mpsc;
use tokio_stream::StreamExt;
use tokio_stream::wrappers::ReceiverStream;

#[tokio::main]
async fn main() {
    let (tx, rx) = mpsc::channel(8);
    tokio::spawn(async move {
        for word in ["hello", "", "async"] {
            let _ = tx.send(word).await;
        }
    });

    let mut words = ReceiverStream::new(rx).filter(|w| !w.is_empty());
    while let Some(word) = words.next().await {
        println!("{}", word);
    }
}
```

## Recap

- A `Stream` is the async version of an `Iterator`, and you get the next value with `next().await`.
- Go through it with `while let Some(x) = stream.next().await`.
- It isn't in the standard library; you can use `tokio-stream`.
