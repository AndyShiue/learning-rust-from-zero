# `Arc<T>`

## Goal of This Episode

Let several threads own the same data together.

## Main Text

The A in `Arc` stands for **atomic**, which literally means "indivisible". When its count goes up or down, the reading, calculating, and writing back are all done in one go, and nobody else can slip in. Apart from that, it's used in exactly the same way as `Rc`:

```rust,editable
use std::sync::Arc;
use std::thread;

fn main() {
    let menu = Arc::new(vec!["curry", "ramen", "dumplings"]);
    let mut handles = vec![];

    for i in 0..3 {
        let menu = Arc::clone(&menu);
        handles.push(thread::spawn(move || {
            println!("Table {} ordered {}", i + 1, menu[i]);
        }));
    }

    for h in handles {
        h.join().expect("The thread failed");
    }
    println!("There are {} dishes on the menu", menu.len());
}
```

This is a fixed pattern:

1. Wrap the data to share with `Arc::new`.
2. Before starting each thread, make one more with `Arc::clone`.
3. Give that one to the closure with `move`.

Only the pointer is copied, and there's just one menu. The `let menu = ...` in the loop is shadowing. It creates a new `menu` each time, which the closure then takes.

### Look, but Don't Change

Like `Rc`, `Arc` only gives you a `&T`. To make changes, you also need the tools from the next few episodes.

### `Arc` Doesn't Make What's Inside Safe

The only thing `Arc` protects is **the count**. If you put a `RefCell` inside, you still can't hand it to other threads.

For `Arc<T>` to have `Send` and `Sync`, `T` must have both `Send` and `Sync`.

- `Sync` is needed because many threads will have a `&T` at the same time.
- `Send` is needed because whichever thread lets go last is responsible for cleaning up `T`, and that isn't necessarily the thread that created it. It's as if the whole thing had been handed to it.

So `Arc<RefCell<T>>` doesn't work. The single-threaded `Rc<RefCell<T>>` becomes `Arc<Mutex<T>>` under multithreading, as you'll see in two episodes.

## Recap

- `Arc<T>` is an `Rc<T>` that works across threads, and changes to its count can't be interrupted.
- The fixed pattern: `Arc::clone` one for each thread first, and then `move` it in.
- It's read-only. `T` must have `Send` and `Sync` to be shared across threads.
