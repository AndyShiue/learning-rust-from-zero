# `Mutex<T>`

## Goal of This Episode

Protect data with a lock, so that only one thread uses it at a time.

## Main Text

Imagine a restroom with only one key. Whoever wants to use it takes the key first and puts it back afterwards. While the key is gone, everyone else waits in line.

`Mutex` (mutual exclusion) is that kind of lock:

```rust,editable
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let log = Arc::new(Mutex::new(Vec::new()));
    let mut handles = vec![];

    for i in 1..=3 {
        let log = Arc::clone(&log);
        handles.push(thread::spawn(move || {
            let mut guard = log.lock().expect("The lock is broken");
            guard.push(format!("Thread {} was here", i));
        })); // guard is cleaned up when the closure ends, which releases the lock
    }

    for h in handles {
        h.join().expect("The thread failed");
    }
    println!("{:?}", log.lock().expect("The lock is broken"));
}
```

- `lock()`: takes the lock. If someone else has it, this **stops here and waits**.
- What you get is a `MutexGuard`, which can be used like a `&mut Vec`, because it has `Deref` and `DerefMut`.
- There's no function for "unlocking". When the `MutexGuard` goes out of scope, `Drop` releases the lock automatically, so you can't possibly forget.

`lock()` returns a `Result`. The reason is left for Episode 10.

### The Data Is inside the Lock

In many languages, the lock and the data are separate, and it's up to you to remember "before using this data, take that lock". Rust puts the data **inside** the `Mutex`. Without taking the lock, you can't touch it at all, so there's nothing to forget.

### `Arc<Mutex<T>>`

This is the combination you'll see most often in multithreading:

- `Arc`: lets everyone have a pointer.
- `Mutex`: lets everyone take turns making changes.

It divides the work between two layers exactly as `Rc<RefCell<T>>` from Chapter 5, Episode 32 does. The difference is that a `RefCell` panics when there's a conflict, while a `Mutex` waits.

### Let Go as Soon as Possible

While you hold the lock, everyone else is waiting. So don't do slow things while holding it:

```rust,editable
use std::sync::Mutex;

fn main() {
    let numbers = Mutex::new(vec![1, 2, 3]);

    let copy = {
        let guard = numbers.lock().expect("The lock is broken");
        guard.clone()
    }; // It's released here

    // Take our time calculating, without affecting others
    let sum: i32 = copy.iter().sum();
    println!("{}", sum);
}
```

You can release it early by narrowing the scope with a pair of braces, or by calling `drop(guard)`.

If you only use it once, you don't even need a variable: with `numbers.lock().expect("The lock is broken").push(4);`, the lock is released as soon as that line ends.

### Why Does `Mutex` Have `Sync`?

`Mutex<T>` only requires `T` to have `Send` for many threads to use it together, and `T` **doesn't need** `Sync`. That's because at any time, only the thread holding the lock can touch the data, as if everyone took turns handing the data to the next person. So even a `Mutex<Cell<i32>>` can be shared.

## Recap

- `Mutex<T>` locks the data inside; you can only use it after getting it with `lock()`, one at a time.
- When the `MutexGuard` goes out of scope, the lock is released automatically.
- `Arc<Mutex<T>>`: `Arc` takes care of sharing, and `Mutex` of taking turns to make changes.
- Hold the lock for as short a time as possible.
