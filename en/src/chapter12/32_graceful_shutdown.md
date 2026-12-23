# Graceful Shutdown

## Goal of This Episode

Combine the tools we've learned to end a program properly.

## Main Text

If a server is simply shut off when it needs to be updated, requests that are halfway through are cut off, and data may be only half written. A better way is like a restaurant closing for the night: hang up a "no more customers" sign at the door, let the customers inside finish their meals, and only then turn off the lights. This is called **graceful shutdown**.

It takes three steps, and for each of them there's a tool we've already learned:

1. **Know that it's time to end**: `tokio::signal::ctrl_c()`, which completes when the user presses Ctrl+C. (On a real server, the system usually sends another signal called SIGTERM, and Tokio has a way to wait for that too.)
2. **Notify every worker**: a `watch` channel.
3. **Wait for everyone to finish up**: a `JoinSet`, plus a `timeout` in case someone never leaves.

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::watch;
use tokio::task::JoinSet;
use tokio::time::{sleep, timeout};

async fn next_job() {
    sleep(Duration::from_millis(100)).await; // Pretend we're waiting for a new job
}

async fn process(id: u32, job: u32) {
    println!("Worker {}: starting job {}", id, job);
    sleep(Duration::from_millis(150)).await;
    println!("Worker {}: finished job {}", id, job);
}

async fn worker(id: u32, mut closing: watch::Receiver<bool>) {
    for job in 1.. {
        tokio::select! {
            _ = closing.changed() => {
                println!("Worker {}: going home", id);
                return;
            }
            _ = next_job() => {}
        }
        process(id, job).await; // Outside the select!, so it won't be interrupted
    }
}

async fn wait_for_stop() {
    tokio::select! {
        _ = tokio::signal::ctrl_c() => println!("Received Ctrl+C"),
        _ = sleep(Duration::from_millis(400)) => println!("Time's up, closing automatically"),
    }
}

#[tokio::main]
async fn main() {
    let (close, closing) = watch::channel(false);
    let mut workers = JoinSet::new();
    for id in 1..=2 {
        workers.spawn(worker(id, closing.clone()));
    }

    wait_for_stop().await;    // 1. Wait for the notice
    let _ = close.send(true); // 2. Tell everyone

    let drain = async { // 3. Wait for everyone to finish up
        while let Some(result) = workers.join_next().await {
            if let Err(e) = result {
                eprintln!("A worker ended abnormally: {}", e);
            }
        }
    };
    if timeout(Duration::from_secs(5), drain).await.is_err() {
        println!("Waited too long, forcing it to end");
        workers.abort_all();
    }
    println!("Lights out");
}
```

(To make it easy to run on the web page, we've made it end automatically after 0.4 seconds. A real server would only wait for the notice.)

After "closing automatically" appears, the jobs in progress still print "finished", and only then do the workers go home.

### The Boundary of Cancellation

The most crucial part of the design is where the `select!` goes in `worker`:

- **Waiting for a new job** is inside the `select!`. At this point, there's nothing in our hands, so it's fine to be cancelled.
- **Processing a job** is outside the `select!`. Once it's started, it's carried through to the end.

If `process` were also put to the right of an equals sign in the `select!`, jobs would be dropped halfway as soon as the notice came. This is the cancellation safety of the last few episodes put into practice.

### Forcing Has Its Limits Too

`abort_all()` only makes a request to cancel, and it doesn't take effect until the job's next `.await`. If a job is doing a long calculation, or is a `spawn_blocking` job that has already started, it can't be stopped this way.

### A More Specialized Tool

The `crate` called `tokio-util` provides `CancellationToken`, which can replace `watch` and makes the meaning clearer:

```rust
# extern crate tokio;
# extern crate tokio_util;
#
# use std::time::Duration;
# use tokio::time::sleep;
use tokio_util::sync::CancellationToken;

# async fn next_job() {
#     sleep(Duration::from_millis(100)).await;
# }
#
# async fn process(id: u32, job: u32) {
#     sleep(Duration::from_millis(150)).await;
#     println!("Worker {}: finished job {}", id, job);
# }
#
async fn worker(id: u32, token: CancellationToken) {
    for job in 1.. {
        tokio::select! {
            _ = token.cancelled() => return,
            _ = next_job() => {}
        }
        process(id, job).await;
    }
}

#[tokio::main]
async fn main() {
    let token = CancellationToken::new();
    let handle = tokio::spawn(worker(1, token.clone()));

    sleep(Duration::from_millis(400)).await;
    token.cancel(); // Notify everyone holding the token
    handle.await.expect("The job failed");
    println!("The end");
}
```

Give everyone a `clone`, call `cancel()` once, and they'll all receive it.

## Recap

- Graceful shutdown: stop accepting new jobs, finish the ones in hand, and then end.
- Get the notice with `ctrl_c()`, tell everyone with `watch` or a `CancellationToken`, and wait for them to finish up with a `JoinSet`, with a time limit.
- The waiting goes inside `select!`, and the processing outside.
