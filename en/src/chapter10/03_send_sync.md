# `Send` / `Sync`

## Goal of This Episode

See how Rust stops the most troublesome mistake in multithreading.

## Main Text

### Data Races

Suppose two threads both add 1 to the same number. Adding 1 looks like a single step, but the computer actually does it in three: read it, add 1, and write it back.

```ignore
The number is 5
A: reads 5
B: reads 5
A: works out 6 and writes it back
B: works out 6 and writes it back (added twice, but the result is 6)
```

With luck, the two don't overlap, and the result is right. So this mistake may only happen once in ten thousand times, which makes it extremely hard to find.

This is called a **data race**: several threads access the same data **at the same time**, **at least one of them is writing**, and there's no coordination whatsoever. When a data race happens, it's not only that numbers may be wrong; there are no guarantees about the behavior of the whole program.

These conditions may sound familiar. The rule in Chapter 4, Episode 10, "either many `&T`s, or just one `&mut T`", is exactly about not letting "others look while someone is changing it". So the borrowing rules can already stop most data races by themselves.

But some types get around this rule, such as `Rc` and `RefCell`. That's why Rust uses two `trait`s to mark which types are suitable for use across threads.

### `Send`: Can Be Handed to Another Thread

**Ownership** of a type with `Send` can be moved to another thread. `i32`, `String`, and `Vec<i32>` all have it.

`Rc` doesn't:

```rust,compile_fail
use std::rc::Rc;
use std::thread;

fn main() {
    let data = Rc::new(5);
    let handle = thread::spawn(move || {
        println!("{}", data); // Error: Rc doesn't have Send
    });
    handle.join().expect("The thread failed");
}
```

### `Sync`: Many Threads Can Look at It Together

A type with `Sync` allows many threads to **hold a `&T` to it at the same time**.

The two are related: `T` having `Sync` is the same as `&T` having `Send`. "Many can look at it together" means "references to it can be handed to others".

| | Meaning |
|---|---|
| `T: Send` | The whole thing can be handed to another thread |
| `T: Sync` | Many threads can hold a `&T` at the same time |

A type with `Sync` usually has `Send` too: if many can look at something at the same time, handing the whole thing to someone else is mostly fine as well. It isn't an absolute rule, though, and Chapter 12, Episode 29 comes across an exception.

### You Don't Implement Them Yourself

These two `trait`s have no methods at all; they're just markers. The compiler decides **automatically**: if all the fields have `Send`, your `struct` has `Send`, and it's the same for `Sync`. A `trait` that's added automatically like this is called an **auto trait**. So you normally don't need to pay attention to them, and the compiler only reminds you when something isn't suitable.

### Understanding the Signature of `spawn`

```rust,ignore
pub fn spawn<F, T>(f: F) -> JoinHandle<T>
where
    F: FnOnce() -> T + Send + 'static,
    T: Send + 'static,
```

- `F: FnOnce() -> T`: a closure that runs once and returns a `T`.
- `F: Send`: the closure is handed to the new thread. It only has `Send` if all the variables it took have `Send`.
- `T: Send`: the result has to be handed back from the new thread.
- `'static`: as we learned in Chapter 5, Episode 26, this means there are no borrows inside that can expire. That's why the previous episode needed `move`.

There are no special rules for `spawn`; all the safety is written in its signature. And no matter how complicated the body of a function is, or how many layers of calls there are in between, the compiler checks all the way down.

## Recap

- Data race: several threads access the same data at the same time, at least one is writing, and there's no coordination.
- `Send`: ownership can be handed to another thread. `Sync`: several threads can hold a `&T` at the same time.
- The compiler decides automatically from the fields; you normally don't write them yourself.
- `spawn` requires `Send + 'static`, so unsafe things can't get in.
