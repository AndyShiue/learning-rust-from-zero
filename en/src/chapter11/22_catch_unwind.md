# `catch_unwind`

## Goal of This Episode

Learn that a panic can be caught, and why you normally shouldn't do it.

## Main Text

When a panic happens, Rust leaves the current function and works its way out layer by layer, cleaning up every value along the way. This process is called **unwinding**. It keeps going until it reaches the outermost layer of the thread.

`catch_unwind` can catch it on the way:

```rust,editable
use std::panic;

fn main() {
    let result = panic::catch_unwind(|| {
        let v = vec![1, 2, 3];
        v[10]
    });

    match result {
        Ok(n) => println!("Result: {}", n),
        Err(_) => println!("There was a panic inside, but the program is still here"),
    }
}
```

The error message is still printed, but the program keeps running.

### When Do You Need It?

- **A Rust function called by C**: a panic can't be allowed to reach the C side, or the whole program is forced to end. You can catch it first, and return an error code instead.
- **You don't want one job to bring down everything**: for example, in a testing tool, when one test panics, the others still have to continue.

### Why Doesn't It Compile Sometimes?

```rust,editable
use std::panic::{self, AssertUnwindSafe};

fn main() {
    let mut list = vec![1, 2];

    let result = panic::catch_unwind(AssertUnwindSafe(|| {
        list.push(3);
        panic!("Only got halfway");
    }));

    println!("{} {:?}", result.is_err(), list);
}
```

If the closure can change things outside, those things may be only half changed after a panic. So the compiler requires the closure to have `UnwindSafe`, which `&mut` doesn't have. `&Cell` and `&RefCell` don't have it either, because you can make changes through them just the same. `AssertUnwindSafe` means "I know, and I'll take care of it". It doesn't do anything for you; it only gets the compiler to let you through.

This is the same worry as with poisoned locks.

### Don't Use It for Ordinary Errors

In some languages, "throwing an error and then catching it" is the everyday way of handling things. In Rust, use `Result` for errors that are going to happen, and leave panics for when the program was written wrong.

Besides, it doesn't always work. If `panic = "abort"` is set in `Cargo.toml`, a panic ends the whole program directly, and there's no chance to catch it.

## Recap

- `catch_unwind` runs a closure and gives an `Err` if it panics, so the program can continue.
- It's mainly used at the boundary of FFI, or to isolate jobs from one another.
- For ordinary errors, use `Result`.

Congratulations on finishing Chapter 11! 🎉 You won't use these features every day, but the next time you see `Box<dyn Error>`, `macro_rules!`, or `unsafe` in someone else's program, you won't be scared.

The next chapter is the last big topic: async. The problem it solves is "spending most of the time waiting", and we'll first build a simple version with our own hands to see what's really going on inside.
