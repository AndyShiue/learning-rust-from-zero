# `JoinSet` and `FuturesUnordered`

## Goal of This Episode

Handle a varying number of jobs, dealing first with whichever completes first.

## Main Text

The number in a `join!` is fixed when you write the program, and you have to wait for all of them. If you're downloading a whole list of URLs and want to handle each one as it completes, you need another way.

### `JoinSet`: A Group of Background Jobs

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::task::JoinSet;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let mut set = JoinSet::new();

    for (name, millis) in [("Big file", 300), ("Small file", 100), ("Medium file", 200)] {
        set.spawn(async move {
            sleep(Duration::from_millis(millis)).await;
            name
        });
    }

    while let Some(result) = set.join_next().await {
        match result {
            Ok(name) => println!("{} downloaded", name),
            Err(e) => println!("A job failed: {}", e),
        }
    }
}
```

The order is small, medium, big: whoever completes first comes out first.

- `spawn` is like `tokio::spawn`: each one is an independent `Task` that can run in parallel, and `Send + 'static` is required.
- `join_next().await` gets the next completed result. When they've all been taken, it returns `None`.
- `abort_all()` cancels all the jobs.
- Unlike with individual `JoinHandle`s, **when a `JoinSet` is gone, all the unfinished jobs in it are cancelled**. You don't have to worry about jobs forgotten in the background.

To limit how many happen at the same time, you can combine it with a `Semaphore`, or look at `set.len()` before each `spawn` and do a `join_next` first if there are too many.

### `FuturesUnordered`: All in the Same `Task`

The `crate` called `futures` provides another choice:

```bash
cargo add futures
```

```rust,editable
# extern crate futures;
# extern crate tokio;
#
use futures::stream::{FuturesUnordered, StreamExt};
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let names = vec![String::from("banana"), String::from("fig"), String::from("apple")];
    let mut tasks = FuturesUnordered::new();

    for name in &names { // Just borrowing
        tasks.push(async move {
            let count = name.chars().count();
            sleep(Duration::from_millis(100 * count as u64)).await;
            (name, count)
        });
    }

    while let Some((name, count)) = tasks.next().await {
        println!("{}: {}", name, count);
    }
}
```

It's more like "a `join!` whose number can change". All the `Future`s take turns moving forward within **the current `Task`**, without any `spawn`, so they can borrow local variables, and `Send` isn't required. It's a `Stream` itself, so you get the results with `next().await`.

It's smarter than the `JoinAll` we wrote in Episode 9: it only `poll`s the ones that have really been woken up, instead of asking all of them every time.

### How to Choose

| | `JoinSet` | `FuturesUnordered` |
|---|---|---|
| Is each job an independent `Task`? | Yes | No |
| Can they be parallel? | Yes | No, if one gets stuck, they all do |
| Can they borrow local variables? | No | Yes |
| Is it limited to Tokio? | Yes | No |

If you aren't sure, choose `JoinSet` first.

## Recap

- `JoinSet` manages a group of independent background jobs; the first to complete comes out first, and the rest are cancelled when it's gone.
- `FuturesUnordered` takes turns within the same `Task`, and can borrow local variables.
