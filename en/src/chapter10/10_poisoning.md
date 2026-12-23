# Poisoning

## Goal of This Episode

See why `lock()` returns a `Result`.

## Main Text

Suppose a thread is holding a lock and moving money from A to B. It has taken the money from A but hasn't yet given it to B, and then it panics. The `MutexGuard` is still cleaned up, and the lock is released. But the data inside is now **only half changed**.

The next one to take the lock ought to know about this. So the `Mutex` makes a note: "The last one panicked while holding the lock." This is called **poisoning**. After that, `lock()` always returns an `Err`:

```rust,editable
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let data = Arc::new(Mutex::new(5));

    let d = Arc::clone(&data);
    let result = thread::spawn(move || {
        let mut guard = d.lock().expect("The lock is broken");
        *guard = 100;
        panic!("Something went wrong halfway through");
    })
    .join();
    println!("Did that thread fail? {}", result.is_err());

    match data.lock() {
        Ok(guard) => println!("All good: {}", *guard),
        Err(e) => println!("Poisoned, and inside is {}", *e.into_inner()),
    }
}
```

### What Should You Do?

**1. Panic along with it.** This is the `.lock().expect("The lock is broken")` that we've been writing all along. Another thread has already gone seriously wrong, and the data may be incorrect, so don't carry on. This is the most common approach.

**2. Don't mind, and keep using it.** If you're sure that the data can't be half changed, for example when it's just a count, you can take the guard out:

```rust,ignore
let guard = data.lock().unwrap_or_else(|e| e.into_inner());
```

The lock stays poisoned, so you have to write this every time.

**3. Repair it.** Check the data, change it back to a reasonable value, and then call `data.clear_poison()`. After that, everything is back to normal.

Whichever you choose, poisoning isn't a memory problem. The data is still a perfectly good `i32`. It only reminds you that the contents may be **logically** wrong.

### `RwLock` Too

It's only poisoned if there's a panic while holding a `write()`. Just reading can't leave the data half changed.

## Recap

- If there's a panic while the lock is held, the `Mutex` is poisoned, and `lock()` returns an `Err` from then on.
- It reminds you that the data may be only half changed.
- The most common approach is to panic along with it using `expect`; when you're sure that it doesn't matter, you can carry on with `into_inner()`.
