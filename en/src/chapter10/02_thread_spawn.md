# `thread::spawn`

## Goal of This Episode

Have two things happen at the same time.

## Main Text

A program can have many **threads**. Each one runs its own code from top to bottom, all at the same time. `main` itself is one of them, and to start a new one, you use `thread::spawn`:

```rust,editable
use std::thread;
use std::time::Duration;

fn main() {
    let handle = thread::spawn(|| {
        for i in 1..=5 {
            println!("Washing machine: minute {}", i);
            thread::sleep(Duration::from_millis(10));
        }
    });

    for i in 1..=5 {
        println!("I'm cooking: step {}", i);
        thread::sleep(Duration::from_millis(10));
    }

    handle.join().expect("The washing machine broke");
}
```

`thread::sleep` makes the current thread rest for a while, and `Duration` represents a length of time.

Run it a few times, and the order of the two sides may differ. The operating system decides who goes first, and **we can't assume any order**.

### Waiting for It to Finish: `join`

`spawn` returns immediately, without waiting for the closure to finish. It gives you a `JoinHandle`. Calling `join()` on it stops there and waits for that thread to end.

What if we don't wait? As soon as `main` ends, the whole program ends, and other threads simply vanish even if they're only halfway through.

### Getting a Result Back

You can get the closure's return value from `join()`:

```rust,editable
use std::thread;

fn main() {
    let handle = thread::spawn(|| {
        let mut sum: u64 = 0;
        for i in 1..=1000 {
            sum += i;
        }
        sum
    });

    println!("We can do other things first");
    let sum = handle.join().expect("The calculation failed");
    println!("The total is {}", sum); // 500500
}
```

`join()` returns a `Result`, because that thread may panic. **When another thread panics, the whole program doesn't stop**; only `join()` gets an `Err`.

### Using Variables from Outside

```rust,compile_fail
use std::thread;

fn main() {
    let name = String::from("Ming");
    let handle = thread::spawn(|| {
        println!("Hi, {}", name); // Error: it's only borrowed
    });
    handle.join().expect("The thread failed");
}
```

The closure only prints `name`, so Rust wants to borrow it. But the new thread may live longer than `name` in `main`, and what was borrowed could expire. We can see that there's a `join`, but the compiler only looks at the signature of `spawn`, which makes no such guarantee.

The solution is to use `move` and hand ownership to the new thread:

```rust,editable
use std::thread;

fn main() {
    let name = String::from("Ming");
    let handle = thread::spawn(move || {
        println!("Hi, {}", name);
    });
    handle.join().expect("The thread failed");
    // name can't be used here anymore
}
```

Chapter 6, Episode 6 said that you need `move` when a closure may outlive the variables outside. This is the classic example.

## Recap

- `thread::spawn(closure)` starts a new thread and immediately returns a `JoinHandle`.
- `join()` waits for it to end and gets the closure's return value; if it panicked, you get an `Err`.
- The order in which things run isn't fixed. When `main` ends, everything ends.
- To use variables from outside, you usually need `move`.
