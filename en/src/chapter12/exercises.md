# Chapter 12 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. Is `async` Needed?

Think about it · after Episode 2

Which suits each of these jobs: `async`, multithreading, or an ordinary program?

1. Downloading pictures from 500 URLs.
2. Shrinking 500 pictures that have already been downloaded.
3. Reading a configuration file, checking its format, and printing the result.
4. A chat room with ten thousand people connected at the same time, most of whom are very quiet.

<details>
<summary>Hint</summary>

Where is the time spent? Waiting for others, or being busy yourself?

</details>

<details>
<summary>Answer</summary>

1. `async`. Nearly all the time is spent waiting for the network.
2. Multithreading. The processor is calculating the whole time, and it only gets faster if more cores work together.
3. An ordinary program. There's only one thing to do, and `async` would just make it more complicated.
4. `async`. Most of the ten thousand connections are waiting, which is exactly what it's good at.

If 1 and 2 have to be done one after the other, you can mix them: download with `async`, and then hand the shrinking to threads dedicated to calculations. You'll see how in Episode 22.

</details>

## 2. Two Plans

Read it · after Episode 3

```rust,editable
# extern crate tokio;
#
async fn wash(name: &str) -> usize {
    println!("Washing the {}", name);
    name.chars().count()
}

#[tokio::main]
async fn main() {
    let a = wash("cup");
    let b = wash("frying pan");
    println!("All set");
    let y = b.await;
    let x = a.await;
    println!("{} {}", x, y);
}
```

<details>
<summary>Hint</summary>

When the line `wash("cup")` runs, does it print anything?

</details>

<details>
<summary>Answer</summary>

```text
All set
Washing the frying pan
Washing the cup
3 10
```

The first two lines only make two plans, and nothing has been washed yet. After that, `b` is the first to be `.await`ed, so the frying pan is washed first. The order is decided by `.await`, not by the order in which they were created.

</details>

## 3. The Rocket That Won't Launch

Fix it · after Episode 10

Here's a hand-written `Future` that counts down by one on each `poll`. After printing 3, it gets stuck forever:

```rust,editable,ignore,mdbook-runnable
# extern crate tokio;
#
use std::pin::Pin;
use std::task::{Context, Poll};

struct Countdown {
    n: u32,
}

impl Future for Countdown {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context) -> Poll<&'static str> {
        if self.n == 0 {
            Poll::Ready("Liftoff!")
        } else {
            println!("{}", self.n);
            self.n -= 1;
            Poll::Pending
        }
    }
}

#[tokio::main]
async fn main() {
    println!("{}", Countdown { n: 3 }.await);
}
```

If you handed it to the simplest `block_on`, from Episode 6, it would launch just fine. Why?

<details>
<summary>Hint</summary>

The first rule in Episode 10: what do you have to do before returning `Pending`?

</details>

<details>
<summary>Answer</summary>

It returned `Pending` without arranging for anyone to wake it up. Tokio never gets a notification, so it doesn't come and `poll` again. The `block_on` from Episode 6 just keeps asking and doesn't need a notification, so it happens to work.

This `Future` can always take another step right away, so it's enough to notify immediately before returning:

```rust
# extern crate tokio;
#
use std::pin::Pin;
use std::task::{Context, Poll};

struct Countdown {
    n: u32,
}

impl Future for Countdown {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<&'static str> {
        if self.n == 0 {
            Poll::Ready("Liftoff!")
        } else {
            println!("{}", self.n);
            self.n -= 1;
            cx.waker().wake_by_ref(); // I can go on, please come again
            Poll::Pending
        }
    }
}

#[tokio::main]
async fn main() {
    println!("{}", Countdown { n: 3 }.await);
}
```

(`wake_by_ref()` notifies just like `wake()`, but doesn't take the `Waker` away.)

When you're really waiting for something else, you can't notify immediately like this, or you'd be back to "Are we there yet? Are we there yet?"

</details>

## 4. What If One Line Were Missing?

Think about it · after Episode 11

Look back at the executor in Episode 11. If you removed **only** the line given in each of the following three places, what would you see when you ran it?

1. `task.wake();` in `Executor::spawn`
2. `waker.wake();` in the timing thread of `Delay`
3. `self.executor.unpark();` in `Wake for Task`

<details>
<summary>Hint</summary>

For each one, ask yourself: is there anything on the list at this point? Is the executor awake?

</details>

<details>
<summary>Answer</summary>

All three get stuck, but in different places:

1. **Nothing is printed.** The jobs aren't put on the list. The executor sees that the list is empty but knows that three aren't complete yet, so it goes to sleep. Since they've never been `poll`ed, nobody will wake it up.
2. **"start" is printed three times.** Every job is `poll`ed in the first round, but when the time is up, nobody is notified, and the list stays empty forever.
3. **"start" is printed three times as well.** Unlike in number 2, the jobs really are put on the list when the time is up, but the executor is still asleep, and nobody tells it. (`park` occasionally wakes up by itself, so with some luck, it may still continue.)

So "waking up" is really two things: **getting on the list**, and **waking the executor**. Both are needed.

</details>

## 5. What Has to Be Remembered?

Think about it · after Episode 15

```rust,ignore
async fn order(id: u32) -> String {
    let name = find_name(id).await; // Stop 1
    let length = name.chars().count();
    println!("The name has {} characters", length);
    let price = find_price(id).await; // Stop 2
    format!("{}: {} dollars", name, price)
}
```

When it's stopped at each of these two places, which variables does the state machine need to remember?

<details>
<summary>Hint</summary>

Only look at what's still used **after** the stop.

</details>

<details>
<summary>Answer</summary>

- **Stop 1**: `id`. It's still needed for `find_price(id)`.
- **Stop 2**: `name`. It's needed on the last line. `length` has already been printed, and `id` has been handed to `find_price`, so neither has to be remembered anymore.

Besides these, each stop also stores the `Future` it's waiting for, that is, the state machine of `find_name(id)` or `find_price(id)` itself.

</details>

## 6. Which Ends First?

Read it · after Episode 23

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn work(name: &str, millis: u64) {
    println!("{} starts", name);
    sleep(Duration::from_millis(millis)).await;
    println!("{} ends", name);
}

#[tokio::main]
async fn main() {
    tokio::join!(work("A", 200), work("B", 100));
    println!("---");
    work("A", 200).await;
    work("B", 100).await;
}
```

What gets printed? How long does each of the two halves take?

<details>
<summary>Hint</summary>

The first half waits for both together, and the second half waits for one to finish before the next.

</details>

<details>
<summary>Answer</summary>

```text
A starts
B starts
B ends
A ends
---
A starts
A ends
B starts
B ends
```

The first half takes about 200 milliseconds, as long as the slowest one. The second half takes 200 + 100 = 300 milliseconds.

</details>

## 7. A Faster Home Page

Change it · after Episode 23

This home page has to prepare three things, which currently takes about 600 milliseconds. They have nothing to do with each other, so make it finish in about 300:

```rust,editable
# extern crate tokio;
#
use std::time::{Duration, Instant};
use tokio::time::sleep;

async fn load_user() -> String {
    sleep(Duration::from_millis(100)).await;
    String::from("Mei")
}

async fn load_news() -> Vec<&'static str> {
    sleep(Duration::from_millis(300)).await;
    vec!["Holiday tomorrow", "New cafeteria menu"]
}

async fn load_unread() -> usize {
    sleep(Duration::from_millis(200)).await;
    3
}

#[tokio::main]
async fn main() {
    let start = Instant::now();

    let user = load_user().await;
    let news = load_news().await;
    let unread = load_unread().await;

    println!("{} {:?} {}", user, news, unread);
    println!("About {} milliseconds", start.elapsed().as_millis());
}
```

What if `load_unread` first needed to know who the `user` is?

<details>
<summary>Hint</summary>

Things that have nothing to do with each other can be waited for together. Things that depend on each other go in the same `async` block.

</details>

<details>
<summary>Answer</summary>

You only need to change these three lines:

```rust,ignore
let (user, news, unread) = tokio::join!(load_user(), load_news(), load_unread());
```

If `load_unread` needs `user`, those two have to be done in order, but they can still go on at the same time as `load_news`:

```rust,ignore
let ((user, unread), news) = tokio::join!(
    async {
        let user = load_user().await;
        let unread = load_unread(&user).await;
        (user, unread)
    },
    load_news(),
);
```

100 + 200 and 300 happen at the same time, so the total is still about 300 milliseconds. Inside the `async` block, things go in order, and at the `join!` outside, they're waited for together. You can combine the two freely.

</details>

## 8. Four Kinds of Channels

Think about it · after Episode 26

Which situation does each of `mpsc`, `oneshot`, `watch`, and `broadcast` suit?

1. A thermometer measures once a second, and the screen only has to show the current temperature.
2. Many users upload photos, and one job is in charge of processing them one by one.
3. Asking the database job to look up some data, and waiting for its answer.
4. In a chat room, when someone speaks, everyone must receive every sentence.

<details>
<summary>Hint</summary>

Are there many receivers? Is it all right to miss some in between?

</details>

<details>
<summary>Answer</summary>

1. `watch`. Only the latest matters, and it's fine to miss a few in between.
2. `mpsc`. Many send, one processes, and each photo is processed once. With a sensible capacity, you also keep too many photos from piling up.
3. `oneshot`. One question, one answer. (The question itself is usually sent through an `mpsc`.)
4. `broadcast`. Everyone must receive every sentence.

</details>

## 9. Try Again

Write it · after Episode 27

This server is very slow the first two times, and only normal the third time:

```rust,ignore
async fn ask(attempt: u32) -> &'static str {
    let millis = if attempt < 3 { 500 } else { 50 };
    sleep(Duration::from_millis(millis)).await;
    "Hello"
}
```

Write an `ask_with_retry`: wait at most 100 milliseconds each time, try again if there's no response, and try at most 5 times. Return `Some(answer)` if it succeeds, and `None` if every try fails.

<details>
<summary>Hint</summary>

`timeout(duration, ask(attempt)).await` gives you a `Result`.

</details>

<details>
<summary>Answer</summary>

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn ask(attempt: u32) -> &'static str {
    let millis = if attempt < 3 { 500 } else { 50 };
    sleep(Duration::from_millis(millis)).await;
    "Hello"
}

async fn ask_with_retry() -> Option<&'static str> {
    for attempt in 1..=5 {
        match timeout(Duration::from_millis(100), ask(attempt)).await {
            Ok(answer) => return Some(answer),
            Err(_) => println!("No response on try {}", attempt),
        }
    }
    None
}

#[tokio::main]
async fn main() {
    println!("{:?}", ask_with_retry().await); // After two failures, Some("Hello")
}
```

When the time is up, `timeout` drops `ask`, which means that it's cancelled, so no earlier `ask` is still waiting behind the scenes.

Real programs usually also rest a little between tries, and rest longer each time. Otherwise, when the other side is already overwhelmed, everyone would just keep knocking on its door.

</details>

## 10. Can't Go Home

Fix it · after Episode 28

This worker should go home after 350 milliseconds, but always finishes all ten jobs before leaving:

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(10);
    tokio::spawn(async move {
        for i in 1..=10 {
            sleep(Duration::from_millis(100)).await;
            if tx.send(i).await.is_err() {
                break;
            }
        }
    });

    loop {
        tokio::select! {
            Some(job) = rx.recv() => println!("Doing job {}", job),
            _ = sleep(Duration::from_millis(350)) => {
                println!("Going home");
                break;
            }
        }
    }
}
```

<details>
<summary>Hint</summary>

Is `sleep(...)` created inside or outside the loop? What happens to the `Future` that lost at the end of each round?

</details>

<details>
<summary>Answer</summary>

Each time a job is done, the `sleep` of this round is cancelled, and the next round creates a new one that starts counting down from 350 milliseconds again. As long as a job comes in every 100 milliseconds, its time never comes.

Put the deadline outside the loop, create it just once, and borrow the same one in every round:

```rust
# extern crate tokio;
#
use std::pin::pin;
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(10);
    tokio::spawn(async move {
        for i in 1..=10 {
            sleep(Duration::from_millis(100)).await;
            if tx.send(i).await.is_err() {
                break;
            }
        }
    });

    let mut off_work = pin!(sleep(Duration::from_millis(350)));
    loop {
        tokio::select! {
            Some(job) = rx.recv() => println!("Doing job {}", job),
            _ = &mut off_work => {
                println!("Going home");
                break;
            }
        }
    }
}
```

The original isn't always wrong, though. If what you want is "go home after 350 milliseconds **in a row** without a new job", then starting the countdown over in every round is exactly right.

</details>

## 11. Saving with a Lock in Hand

Fix it · after Episode 29

```rust,editable,compile_fail
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

async fn save(total: i32) {
    tokio::time::sleep(Duration::from_millis(10)).await;
    println!("Saved: {}", total);
}

async fn record(scores: Arc<Mutex<Vec<i32>>>, score: i32) {
    let mut list = scores.lock().expect("The lock is broken");
    list.push(score);
    save(list.iter().sum()).await;
}

#[tokio::main]
async fn main() {
    let scores = Arc::new(Mutex::new(vec![90, 80]));
    let handle = tokio::spawn(record(Arc::clone(&scores), 70));
    handle.await.expect("The job failed");
}
```

Please fix `record` without switching to Tokio's `Mutex`.

<details>
<summary>Hint</summary>

Is `list` really still needed while saving? All that's needed is one number.

</details>

<details>
<summary>Answer</summary>

```rust
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

async fn save(total: i32) {
    tokio::time::sleep(Duration::from_millis(10)).await;
    println!("Saved: {}", total);
}

async fn record(scores: Arc<Mutex<Vec<i32>>>, score: i32) {
    let total = {
        let mut list = scores.lock().expect("The lock is broken");
        list.push(score);
        list.iter().sum()
    }; // The lock is released here
    save(total).await;
}

#[tokio::main]
async fn main() {
    let scores = Arc::new(Mutex::new(vec![90, 80]));
    let handle = tokio::spawn(record(Arc::clone(&scores), 70));
    handle.await.expect("The job failed"); // Saved: 240
}
```

First work out what you need while holding the lock, leave with the result, and only then do the slow part. Not only does it compile, but others also don't have to wait for you to save.

Think it through, though: between releasing the lock and saving, someone else may have added a new score. That doesn't matter here, but if "changing" and "saving" must be tied together, with nobody cutting in, that's when you really need Tokio's `Mutex`.

</details>
