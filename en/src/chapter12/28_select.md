# `select!`

## Goal of This Episode

Wait for several things at the same time, and handle whichever is ready first.

## Main Text

`join!` waits for all of them. `select!` **waits for one of them**, and cancels the others.

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn ask(name: &str, millis: u64) -> String {
    sleep(Duration::from_millis(millis)).await;
    format!("the answer from {}", name)
}

#[tokio::main]
async fn main() {
    let answer = tokio::select! {
        a = ask("server A", 300) => a,
        b = ask("server B", 100) => b,
        _ = sleep(Duration::from_secs(1)) => String::from("nobody answered"),
    };
    println!("{}", answer);
}
```

Each line is called a **branch**, and is written like this:

```ignore
pattern = Future => what to do when it completes
```

- You **don't write** `.await` after the `Future`.
- When it completes, the result goes into the pattern on the left. If you don't need it, write `_`.
- As with `match`, the whole `select!` gives a value, and all the branches must have the same type.

`timeout` from the previous episode is really a race between "the job" and "the timer", to see which completes first.

### In a Loop

The most common usage is handling jobs while watching out for someone telling you to stop:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::{mpsc, oneshot};
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (jobs, mut inbox) = mpsc::channel(8);
    let (stop, mut stopped) = oneshot::channel::<()>();

    tokio::spawn(async move {
        for i in 1.. {
            if jobs.send(i).await.is_err() {
                break; // Nobody is receiving anymore
            }
            sleep(Duration::from_millis(100)).await;
        }
    });
    tokio::spawn(async move {
        sleep(Duration::from_millis(350)).await;
        let _ = stop.send(());
    });

    loop {
        tokio::select! {
            job = inbox.recv() => match job {
                Some(n) => println!("Handling job {}", n),
                None => break,
            },
            _ = &mut stopped => {
                println!("Received the notice to stop");
                break;
            }
        }
    }
}
```

`&mut stopped` only borrows this `Future` instead of handing it over, so that we can go on waiting for the same one in the next round. (As long as a `Future` can be moved freely, that is, has the `Unpin` from Episode 18, a `&mut` to it also counts as a `Future`. One without `Unpin` has to be pinned with `pin!` first, as shown below.)

### The Losers Are Cancelled in Every Round

Each time `select!` ends, the `Future`s that aren't complete are all dropped, which is the cancellation from the previous episode. In a loop, **this happens once in every round**. So whatever you put in it must be safe to cancel:

- `inbox.recv()` is safe: no message is lost when it's cancelled.
- `read_exact` isn't safe: as soon as another branch completes first, the progress of a half-finished read is gone.

Timers have a similar problem. If you write `_ = sleep(Duration::from_secs(1))` in the loop, **the countdown starts over** in every round, and as long as jobs keep coming in, it never expires. If you want the whole loop to share one deadline, put it outside, pin it with the `pin!` from Episode 19, and then borrow it:

```rust,ignore
let mut deadline = pin!(sleep(Duration::from_secs(1)));
loop {
    tokio::select! {
        Some(job) = inbox.recv() => handle(job),
        _ = &mut deadline => break,
    }
}
```

The safe principle is: **only use `select!` to wait for "what's the next thing", and put the real processing in the braces after it, or outside the `select!`**. Once a branch has been chosen, the contents of its braces aren't interrupted by other branches.

### Adding Conditions

```rust,ignore
tokio::select! {
    Some(job) = inbox.recv(), if !paused => handle(job).await,
    Some(cmd) = commands.recv() => run(cmd),
    else => break,
}
```

- **`if condition`**: if the condition isn't met, this branch isn't waited for this time. (Note that the expression to the right of the equals sign is still evaluated; it's just that the resulting `Future` isn't `poll`ed.)
- **The pattern doesn't match**: for example, if `recv()` gives `None`, which doesn't match `Some(job)`, this branch drops out, and we go on waiting for the others.
- **`else`**: runs when all the branches have dropped out. If there's no `else` and they've all dropped out, it panics.

### Who Has Priority?

When several complete at the same time, `select!` randomly chooses which one to start checking from, so that the same one doesn't always win.

If you need them to be checked in a fixed order from top to bottom, you can add `biased;` at the very beginning. Then the order becomes important: if the first branch always has something to do, the ones after it never get their turn. So the "notice to stop" should go at the very top.

## Recap

- `select!` waits for the first branch to complete, and the others are cancelled.
- In a loop, there's cancellation in every round, so only put cancellation safe operations in it.
- Use `select!` to wait for the next thing, and put the real processing in the braces or outside.
- You can add a condition with `if`, handle all the branches dropping out with `else`, and fix the order with `biased;`.
