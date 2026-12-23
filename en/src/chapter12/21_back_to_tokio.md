# Back to Tokio

## Goal of This Episode

Get to know Tokio again, with the low-level knowledge we've just learned.

## Main Text

Tokio has a counterpart for everything we've made:

| Ours | Tokio's |
|---|---|
| `Executor::spawn` | `tokio::spawn` |
| `JoinHandle` | `tokio::task::JoinHandle` |
| `Executor::block_on` | `Runtime::block_on` |
| `Delay` | `tokio::time::sleep` |
| The reactor and `Read` | The various types in `tokio::net` |

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn add_slowly(a: i32, b: i32) -> i32 {
    sleep(Duration::from_millis(300)).await;
    a + b
}

#[tokio::main]
async fn main() {
    let x = tokio::spawn(add_slowly(1, 2));
    let y = tokio::spawn(add_slowly(10, 20));

    let total = x.await.expect("x failed") + y.await.expect("y failed");
    println!("{}", total);
}
```

### Small Differences in `JoinHandle`

- `.await` gives you a `Result`. If a background job panics, it doesn't affect other jobs; you get an `Err` here instead.
- If you drop the `JoinHandle`, the background job **still continues**, only nobody is waiting for the result. To stop it, call `abort()`.
- When `main` ends, background jobs that aren't finished are dropped, so always wait for the important ones.

### The Most Common Mistake: Not `Send`

By default, Tokio uses many threads to run `Task`s together. A `Task` may be on thread A this time, and after pausing, continue on thread B next time. So `tokio::spawn` requires the whole `Future` to be `Send`.

Episode 15 said that variables crossing an `.await` are stored in the state machine. So if even one variable that **crosses an `.await`** isn't `Send`, the whole `Future` isn't `Send`:

```rust,compile_fail
# extern crate tokio;
#
use std::rc::Rc;
use std::time::Duration;

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        let n = Rc::new(5);
        tokio::time::sleep(Duration::from_millis(10)).await; // n crosses this point
        println!("{}", n);
    });
    handle.await.expect("The job failed");
}
```

The error message says that this `Future` can't be safely sent to another thread, and points out which variable it is and which `.await` it crosses. There are two solutions:

**1. Switch to a type that's `Send`**, for example by replacing `Rc` with `Arc`.

**2. Don't let it cross the `.await`**, by using braces to end it earlier:

```rust,editable
# extern crate tokio;
#
use std::rc::Rc;
use std::time::Duration;

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        let doubled = {
            let n = Rc::new(5);
            *n * 2
        }; // n is gone here
        tokio::time::sleep(Duration::from_millis(10)).await;
        println!("{}", doubled);
    });
    handle.await.expect("The job failed");
}
```

### `block_on` Doesn't Have This Restriction

`Runtime::block_on` keeps the `Future` on the current thread the whole time, so it doesn't need `Send`, or `'static` either. The `main` of `#[tokio::main]` is itself handed to `block_on` to run, so you can use an `Rc` inside `main`.

### Choosing the Number of Threads

```rust,editable
# extern crate tokio;
#
#[tokio::main(flavor = "current_thread")]
async fn main() {
    println!("Using only one thread");
}
```

- The default is `multi_thread`. The number of threads is usually equal to the number of cores, and you can also specify it with `worker_threads = 4`.
- `current_thread` uses only one, which is simpler, but there's no parallelism. Even with only one thread, `tokio::spawn` still requires `Send`.

## Recap

- Tokio's `JoinHandle` gives a `Result`, because the background job may panic.
- `tokio::spawn` requires `Send`, so all the variables that cross an `.await` must be `Send`.
- You can switch to `Arc`, or have the variable disappear before the `.await`.
