# Atomic Types

## Goal of This Episode

Let several threads safely change the same number.

## Main Text

The count of an `Arc` uses atomic operations. We can use them ourselves too: the standard library provides types such as `AtomicI32`, `AtomicUsize`, and `AtomicBool`:

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicI32, Ordering};
use std::thread;

fn main() {
    let count = Arc::new(AtomicI32::new(0));
    let mut handles = vec![];

    for _ in 0..4 {
        let count = Arc::clone(&count);
        handles.push(thread::spawn(move || {
            for _ in 0..1000 {
                count.fetch_add(1, Ordering::Relaxed);
            }
        }));
    }

    for h in handles {
        h.join().expect("The thread failed");
    }
    println!("{}", count.load(Ordering::Relaxed)); // Always 4000
}
```

- `load(...)`: read.
- `store(value, ...)`: write.
- `fetch_add(value, ...)`: add to it, and return the value **before** the addition.

`fetch_add` is one indivisible action, so "two people both reading 5" can't happen.

If you changed it to `load`, then add 1, then `store`, there would be a gap again, and the result might be less than 4000. Each step is atomic on its own, but all of them together aren't.

### No `&mut` Needed

`fetch_add` only needs `&self`, so it can be used inside an `Arc`. This is interior mutability too, like a multithreaded version of `Cell`. The difference is that the processor guarantees that its operations aren't interrupted, so it has `Sync`.

### What Is `Ordering`?

(This `Ordering` just happens to have the same name as the `Ordering` for comparisons. They're unrelated.)

To run faster, the compiler and the processor may **rearrange the order of instructions**, as long as the result is the same as far as this thread itself is concerned. But other threads may see things happen in a different order.

Suppose A prepares some data and then raises a flag, and B reads the data only after seeing the flag:

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, AtomicI32, Ordering};
use std::thread;

fn main() {
    let data = Arc::new(AtomicI32::new(0));
    let ready = Arc::new(AtomicBool::new(false));

    let (d, r) = (Arc::clone(&data), Arc::clone(&ready));
    let handle = thread::spawn(move || {
        d.store(42, Ordering::Relaxed);  // 1. Prepare the data
        r.store(true, Ordering::SeqCst); // 2. Raise the flag
    });

    while !ready.load(Ordering::SeqCst) {
        thread::yield_now(); // Not ready yet, let others work first
    }
    println!("{}", data.load(Ordering::Relaxed)); // Always 42
    handle.join().expect("The thread failed");
}
```

`Ordering` says whether this operation should also guarantee the order of **other data**:

- `Relaxed`: only guarantees that this number itself is right, and says nothing about the order of anything else. If both operations on the flag used it, B might see the raised flag and still read 0 as the data.
- `SeqCst`: the strictest. If B sees the flag, it's certain to see everything that was done before the flag was raised.

For simple counting, `Relaxed` is fine. In other situations, use `SeqCst` if you're not sure. You'll also see `Acquire` and `Release`, which are in between and are meant exactly for this kind of "it's ready" situation.

Be careful: atomics are only suitable for a **single** number or flag. To protect a `Vec`, or to keep several values consistent, use the `Mutex` from the next episode.

## Recap

- Types such as `AtomicI32` and `AtomicBool` let several threads make changes safely through a `&`.
- `fetch_add` is one action, while a `load` followed by a `store` leaves a gap.
- Use `Relaxed` for simple counting, and `SeqCst` when you're not sure.
- More complicated data needs a lock.
