# `RwLock<T>`

## Goal of This Episode

Let many threads read at the same time.

## Main Text

Whether you want to read or write, `Mutex` only lets one in at a time. But if everyone is just looking, there's no harm in looking at the same time.

`RwLock` (read-write lock) treats the two separately:

```rust,editable
use std::sync::{Arc, RwLock};
use std::thread;

fn main() {
    let price = Arc::new(RwLock::new(100));
    let mut handles = vec![];

    for i in 1..=3 {
        let price = Arc::clone(&price);
        handles.push(thread::spawn(move || {
            let p = price.read().expect("The lock is broken"); // Many can read together
            println!("Customer {} sees {} dollars", i, *p);
        }));
    }

    {
        let mut p = price.write().expect("The lock is broken"); // Only one can write
        *p = 80;
    }

    for h in handles {
        h.join().expect("The thread failed");
    }
}
```

- `read()`: many can have it at the same time, but only for reading.
- `write()`: only one can have it, and nobody can be reading at that time.

The rule is exactly the same as for borrowing: **many reads, or one write**. It's the multithreaded version of `RefCell`, except that it waits when there's a conflict instead of panicking.

A customer may see 100 or 80, because the order isn't fixed. But nobody will ever see a value that's only half changed.

### Which One Should You Use?

Start with `Mutex`, which is simpler. `RwLock` also has to keep track of how many are reading, so it costs more itself. It suits situations where **reads far outnumber writes, and each read takes some time**.

Also, if someone is always reading, a writer may have to wait for a very long time, which is called **starvation**.

### Don't Take It Twice in the Same Thread

If you're already holding a `read()` and call `read()` again, it may look harmless, but it could get stuck forever. If someone was waiting to write in the meantime, some systems make later readers line up behind the writer, and you'd be waiting for yourself. The documentation says that it may also panic. So let go when you're done, and then take it again.

Also, for an `RwLock<T>` to be shared across threads, `T` needs both `Send` and `Sync`, because there really will be many holding a `&T` at the same time.

## Recap

- `RwLock<T>`: many `read()`s, or one `write()`.
- It suits situations where reads far outnumber writes; normally, just use `Mutex`.
- Don't take the same lock twice in the same thread.
