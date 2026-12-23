# `Rc` under Multithreading

## Goal of This Episode

See why `Rc` doesn't even have `Send`.

## Main Text

You can hand over a whole `RefCell`, but not an `Rc`:

```rust,compile_fail
use std::rc::Rc;
use std::thread;

fn main() {
    let a = Rc::new(String::from("data"));
    let b = Rc::clone(&a);

    let handle = thread::spawn(move || {
        println!("{}", b); // Error: Rc doesn't have Send
    });

    println!("{}", a);
    handle.join().expect("The thread failed");
}
```

The difference is that an `Rc` is **shared** by nature. Even if you hand over the whole of `b`, `a` stays here. They point to the same data, and they **share the same count**.

The count of an `Rc` is an ordinary integer too. If two threads `clone` or clean up at the same time, they change it at the same time:

```ignore
The count is 2
A: reads 2
B: reads 2
A: cleans up and writes back 1
B: cleans up and writes back 1 (it should be 0; now the data will never be cleaned up)
```

It could also go wrong the other way, reaching zero too early, so that the data is cleaned up while someone is still using it. That's even more dangerous.

So `Rc` has neither `Send` nor `Sync`, and has to stay within a single thread.

### Why Not Just Make It Safe?

Because safety has a price. With a count that works across threads, every addition and subtraction is slower. Most programs don't need it, so the standard library offers both and lets you choose. The next episode is about the other one.

If you accidentally choose the wrong one, that's all right: the compiler will tell you. This is something really special about Rust. You can use the faster one with confidence, and you'll be reminded when you need to switch.

## Recap

- Even if you hand over one `Rc`, the other `Rc`s still share the same count.
- The count is an ordinary integer, and several threads adding and subtracting at the same time would go wrong, so `Rc` has neither `Send` nor `Sync`.
- Within a single thread, `Rc` is faster.
