# Chapter 10 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

A multithreaded program may run in a different order each time, so for some of these exercises, you have to press Run a few times before you can see the problem.

## 1. Who's Back First?

Read it · after Episode 2

```rust,editable
use std::thread;
use std::time::Duration;

fn main() {
    let mut handles = vec![];
    for i in 1..=3 {
        handles.push(thread::spawn(move || {
            thread::sleep(Duration::from_millis(40 - 10 * i));
            i * 100
        }));
    }
    println!("They're all off");

    for h in handles {
        println!("{}", h.join().expect("The thread failed"));
    }
}
```

The third thread finishes first. What gets printed? Is it the same every time?

<details>
<summary>Hint</summary>

Who does the printing? In what order does it wait?

</details>

<details>
<summary>Answer</summary>

```text
They're all off
100
200
300
```

It's the same every time. The threads finish in the order 3, 2, 1, but they don't print anything; they only return numbers. All the printing is done by `main`, and `main` follows the order of `handles`, waiting for one to finish before it waits for the next. The 300 was ready long ago, but its turn only comes after the first two have been collected.

This is the simplest way to get a fixed order: let the other threads only calculate, and have a single thread collect and print.

</details>

## 2. Hired Help, but No Faster

Fix it · after Episode 2

Three dishes take 200 milliseconds each. Made at the same time, they should only take 200 milliseconds, but this program takes 600:

```rust,editable
use std::thread;
use std::time::{Duration, Instant};

fn cook(name: &str) {
    thread::sleep(Duration::from_millis(200));
    println!("{} is ready", name);
}

fn main() {
    let start = Instant::now();
    for name in ["Rice", "Soup", "Salad"] {
        let handle = thread::spawn(move || cook(name));
        handle.join().expect("The thread failed");
    }
    println!("About {} milliseconds", start.elapsed().as_millis());
}
```

(`Instant::now()` records the current time, and `elapsed()` is how much time has passed since then.)

<details>
<summary>Hint</summary>

`join` stops and waits. When does the second thread get started?

</details>

<details>
<summary>Answer</summary>

Right after starting a thread, it waits for it to end, and only then starts the next one. That's no different from making the dishes one by one yourself. Start them all first, and then wait for them together:

```rust
use std::thread;
use std::time::{Duration, Instant};

fn cook(name: &str) {
    thread::sleep(Duration::from_millis(200));
    println!("{} is ready", name);
}

fn main() {
    let start = Instant::now();
    let mut handles = vec![];
    for name in ["Rice", "Soup", "Salad"] {
        handles.push(thread::spawn(move || cook(name)));
    }
    for handle in handles {
        handle.join().expect("The thread failed");
    }
    println!("About {} milliseconds", start.elapsed().as_millis());
}
```

The compiler can't see this kind of mistake. The result is even correct; the time is just wasted for nothing.

</details>

## 3. Shared Settings

Fix it · after Episode 6

```rust,editable,compile_fail
use std::rc::Rc;
use std::thread;

struct Config {
    shop: String,
    tax: i32,
}

fn main() {
    let config = Rc::new(Config { shop: String::from("Hua's Noodles"), tax: 5 });

    let mut handles = vec![];
    for price in [100, 200] {
        let config = Rc::clone(&config);
        handles.push(thread::spawn(move || {
            println!("{}: {} dollars", config.shop, price * (100 + config.tax) / 100);
        }));
    }
    for h in handles {
        h.join().expect("The thread failed");
    }
}
```

How many places do you have to change? After that, do you need to mark `Config` with `Send` or `Sync` yourself?

<details>
<summary>Hint</summary>

Look at which type the error message says can't be sent to another thread.

</details>

<details>
<summary>Answer</summary>

Just replace every `Rc` with `Arc`, which is three places in total:

```rust
use std::sync::Arc;
use std::thread;

struct Config {
    shop: String,
    tax: i32,
}

fn main() {
    let config = Arc::new(Config { shop: String::from("Hua's Noodles"), tax: 5 });

    let mut handles = vec![];
    for price in [100, 200] {
        let config = Arc::clone(&config);
        handles.push(thread::spawn(move || {
            println!("{}: {} dollars", config.shop, price * (100 + config.tax) / 100);
        }));
    }
    for h in handles {
        h.join().expect("The thread failed");
    }
}
```

`Config` doesn't need to change. Its fields, a `String` and an `i32`, both have `Send` and `Sync`, so the compiler adds them automatically. Everyone is only reading, so no lock is needed either.

</details>

## 4. Counting Votes Together

Write it · after Episode 8

There are three ballot boxes. Each is counted by its own thread, and the results are recorded in the same `HashMap`:

```rust,ignore
let boxes = vec![
    vec!["cat", "dog", "cat"],
    vec!["dog", "cat"],
    vec!["rabbit", "cat", "dog"],
];
```

At the end, print how many votes the cat, the dog, and the rabbit got.

<details>
<summary>Hint</summary>

It's shared and has to be changed, so use `Arc<Mutex<HashMap<&str, i32>>>`. For counting, use the `entry` from Chapter 8, Episode 2.

</details>

<details>
<summary>Answer</summary>

```rust
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let boxes = vec![
        vec!["cat", "dog", "cat"],
        vec!["dog", "cat"],
        vec!["rabbit", "cat", "dog"],
    ];

    let counts = Arc::new(Mutex::new(HashMap::new()));
    let mut handles = vec![];
    for votes in boxes {
        let counts = Arc::clone(&counts);
        handles.push(thread::spawn(move || {
            for name in votes {
                let mut counts = counts.lock().expect("The lock is broken");
                *counts.entry(name).or_insert(0) += 1;
            }
        }));
    }
    for h in handles {
        h.join().expect("The thread failed");
    }

    let counts = counts.lock().expect("The lock is broken");
    for name in ["cat", "dog", "rabbit"] {
        println!("{} {}", name, counts[name]); // cat 4, dog 3, rabbit 1
    }
}
```

There's an even better way: have each thread count in its own `HashMap`, hand it back through `join()`, and let `main` add them all up at the end. Then there's no lock at all from beginning to end. If you can avoid sharing, don't share.

</details>

## 5. Too Many Tickets Sold

Fix it · after Episode 8

There are only 100 tickets, sold at 8 windows together, and yet more than a hundred are sold:

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicI32, Ordering};
use std::thread;
use std::time::Duration;

fn main() {
    let left = Arc::new(AtomicI32::new(100));

    let mut handles = vec![];
    for _ in 0..8 {
        let left = Arc::clone(&left);
        handles.push(thread::spawn(move || {
            let mut sold = 0;
            while left.load(Ordering::SeqCst) > 0 {
                thread::sleep(Duration::from_millis(1)); // Paying takes a moment
                left.fetch_sub(1, Ordering::SeqCst);
                sold += 1;
            }
            sold
        }));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("The thread failed");
    }
    println!("Sold {} tickets", total);
}
```

Every operation is atomic, and it even uses the strictest `SeqCst`. So why are too many sold?

<details>
<summary>Hint</summary>

When only the last ticket is left and two windows both see "1 left", what happens next?

</details>

<details>
<summary>Answer</summary>

"Check whether there are any left" and "sell one" are **two** actions, with a gap in between. When only one is left, several windows see that there's still a ticket, and each of them sells one.

To turn the check and the change into one thing, the most direct way is to do both while holding the same lock:

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let left = Arc::new(Mutex::new(100));

    let mut handles = vec![];
    for _ in 0..8 {
        let left = Arc::clone(&left);
        handles.push(thread::spawn(move || {
            let mut sold = 0;
            loop {
                let mut left = left.lock().expect("The lock is broken");
                if *left == 0 {
                    return sold;
                }
                *left -= 1;
                sold += 1;
            }
        }));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("The thread failed");
    }
    println!("Sold {} tickets", total); // Always 100
}
```

Note that this **isn't** a data race, so Rust doesn't stop you. The compiler guarantees that each read and write is complete, but only you know "which steps must be done together".

</details>

## 6. The Ending That Never Comes

Fix it · after Episode 11

After printing "Received" three times, this program gets stuck:

```rust,editable,ignore,mdbook-runnable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * 100).expect("Nobody is receiving");
        });
    }

    let mut total = 0;
    for n in rx {
        println!("Received {}", n);
        total += n;
    }
    println!("{} in total", total);
}
```

<details>
<summary>Hint</summary>

When does `for n in rx` end? Who's still holding a sending end now?

</details>

<details>
<summary>Answer</summary>

The three threads each took a `clone`, and the original `tx` is still in `main`'s hands. The receiver thinks "someone may still send something" and keeps waiting forever.

Just let go of it after the loop:

```rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * 100).expect("Nobody is receiving");
        });
    }
    drop(tx);

    let mut total = 0;
    for n in rx {
        println!("Received {}", n);
        total += n;
    }
    println!("{} in total", total); // 600
}
```

</details>

## 7. Which One Should You Use?

Think about it · after Episode 11

Which tool would you choose in each of these situations? You can choose from `Arc`, atomics, `Mutex`, `RwLock`, and channels, and you can also combine them.

1. Ten threads all look things up in the same dictionary, which never changes from beginning to end.
2. Counting how many requests the whole program has processed.
3. One thread reads a file, and hands each line to another thread for analysis as soon as it's been read.
4. Several threads add and remove names on the same leaderboard.
5. A very large price list that's looked up thousands of times a second and updated only once a day.

<details>
<summary>Hint</summary>

First ask yourself: does it need to be changed? Is everyone **sharing** the same thing, or is something being **handed** to the next person?

</details>

<details>
<summary>Answer</summary>

1. Just `Arc`. Nobody changes it, so no lock is needed.
2. An atomic. It's just one number, and `fetch_add` is the simplest.
3. A channel. Things are passed on as soon as they're done, and don't have to be shared.
4. `Arc<Mutex<...>>`. Everyone has to change the same, more complicated data.
5. `Arc<RwLock<...>>`. Reads far outnumber writes, so let everyone read at the same time.

These aren't the only answers. For example, `Mutex` is correct for number 5 too; people looking things up just have to line up. Start with the simple one, and only switch if it's really too slow.

</details>

## 8. Waiting for Yourself

Fix it · after Episode 12

This program gets stuck without printing anything (on some systems, it may panic):

```rust,editable,ignore,mdbook-runnable
use std::sync::Mutex;

fn report(total: &Mutex<i32>) {
    println!("Now {} dollars", *total.lock().expect("The lock is broken"));
}

fn deposit(total: &Mutex<i32>, amount: i32) {
    let mut money = total.lock().expect("The lock is broken");
    *money += amount;
    report(total);
}

fn main() {
    let total = Mutex::new(0);
    deposit(&total, 100);
    deposit(&total, 50);
}
```

Looked at separately, there's nothing wrong with either function.

<details>
<summary>Hint</summary>

When `report` is called, is `money` still there?

</details>

<details>
<summary>Answer</summary>

`money` is a guard, and the lock isn't released until `deposit` ends. When `report` is called at this point, it wants the same lock, so we end up waiting for ourselves.

Use braces to release the lock earlier:

```rust
use std::sync::Mutex;

fn report(total: &Mutex<i32>) {
    println!("Now {} dollars", *total.lock().expect("The lock is broken"));
}

fn deposit(total: &Mutex<i32>, amount: i32) {
    {
        let mut money = total.lock().expect("The lock is broken");
        *money += amount;
    } // Released here
    report(total);
}

fn main() {
    let total = Mutex::new(0);
    deposit(&total, 100); // Now 100 dollars
    deposit(&total, 50);  // Now 150 dollars
}
```

You can also write `drop(money);`, or simply `*total.lock().expect("The lock is broken") += amount;`, where the lock is released as soon as that line ends.

Make it a habit: if you're holding a lock and about to call another function, first think about whether that function takes a lock too.

</details>

## 9. No `Arc` Needed

Change it · after Episode 13

Rewrite this with `thread::scope`, and get rid of the `Arc`:

```rust,editable
use std::sync::Arc;
use std::thread;

fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn main() {
    let pages = Arc::new(vec!["the quick brown fox", "jumps over", "the lazy dog"]);

    let mut handles = vec![];
    for i in 0..pages.len() {
        let pages = Arc::clone(&pages);
        handles.push(thread::spawn(move || count_words(pages[i])));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("The thread failed");
    }
    println!("{}", total); // 9
}
```

<details>
<summary>Hint</summary>

Inside the `scope`, you can go through `&pages` directly. The structure is the same as before: start them all first, and then `join` them one by one.

</details>

<details>
<summary>Answer</summary>

```rust
use std::thread;

fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn main() {
    let pages = vec!["the quick brown fox", "jumps over", "the lazy dog"];

    let total = thread::scope(|s| {
        let mut handles = vec![];
        for page in &pages {
            handles.push(s.spawn(move || count_words(page)));
        }

        let mut total = 0;
        for h in handles {
            total += h.join().expect("The thread failed");
        }
        total
    });
    println!("{}", total); // 9
}
```

There's still one `move` here. `page` is a variable of the loop, and it's gone when this round ends, so it (a reference) has to be copied into the closure. The `pages` it points to is outside the `scope` and is there the whole time, so no `Arc` is needed.

</details>
