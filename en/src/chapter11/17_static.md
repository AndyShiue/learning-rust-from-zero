# `static` Variables

## Goal of This Episode

Get to know variables shared by the whole program.

## Main Text

```rust,editable
static APP_NAME: &str = "My App";
const MAX: i32 = 100;

fn main() {
    println!("{} {}", APP_NAME, MAX);
}
```

`static` and `const` look very similar when written. The differences are:

- `const`: every place that uses it is directly replaced with the **value**, and it has no fixed location.
- `static`: there's only **one** in the whole program, placed at a fixed address, and it's there from beginning to end.

So a reference to a `static` is `'static`. Normally, just use `const`, and only use `static` when you really need "just one".

### When You Need to Change It

The most common example is a global counter. Use a type that has interior mutability and `Sync`:

```rust,editable
use std::sync::Mutex;
use std::sync::atomic::{AtomicU32, Ordering};

static VISITS: AtomicU32 = AtomicU32::new(0);
static LOG: Mutex<Vec<String>> = Mutex::new(Vec::new());

fn visit(name: &str) {
    VISITS.fetch_add(1, Ordering::Relaxed);
    LOG.lock().expect("The lock is broken").push(name.to_string());
}

fn main() {
    visit("Ming");
    visit("Hua");
    println!("{} visits", VISITS.load(Ordering::Relaxed));
    println!("{:?}", LOG.lock().expect("The lock is broken"));
}
```

Every thread can see a `static`, so it must have `Sync`. Putting a `RefCell` there doesn't compile. It's shared by nature, so it doesn't need an `Arc` either.

### Don't Use `static mut`

```rust,ignore
static mut COUNT: i32 = 0;

fn increment() {
    unsafe {
        COUNT += 1; // Two threads calling this at the same time is a data race
    }
}
```

This `increment` is **itself wrong**. It looks like a safe function, and anyone can call it from several threads at the same time, which causes undefined behavior. Adding `unsafe { }` only lets it compile; it doesn't make it safe.

You'll see `static mut` in older programs. These days, you can always use an atomic or a `Mutex` instead.

### Use Fewer Global Variables

Even when they're safe, global variables make a program hard to understand: anywhere may change them, and tests may affect each other. If you can pass something as a parameter, that's still the better choice.

## Recap

- There's only one of a `static` in the whole program, while a `const` is directly replaced with its value.
- When you need to change it, use an `AtomicXxx` or a `Mutex`.
- Don't use `static mut`.
