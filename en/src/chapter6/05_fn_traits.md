# `FnOnce` / `FnMut` / `Fn`

## Goal of This Episode

Write functions that accept closures.

## Main Text

Every closure has a different type, and we can't write its name. So how do we write the parameter? The answer is an old friend from Chapter 5: use a `trait`. `Fn`, `FnMut`, and `FnOnce` are three `trait`s in the standard library.

```rust,editable
fn repeat(times: i32, mut action: impl FnMut(i32)) {
    for i in 1..=times {
        action(i);
    }
}

fn main() {
    let mut total = 0;
    repeat(5, |i| total += i);
    println!("{}", total); // 15

    repeat(3, |i| println!("Round {}", i));
}
```

`impl FnMut(i32)` reads as "something that takes an `i32`, returns nothing, and can be called many times". If there's a return value, write `impl FnMut(i32) -> bool`.

The `mut` before the parameter is there because calling an `FnMut` needs `&mut self`.

### How They're Related

```rust,ignore
trait FnOnce { /* ... */ }        // Can be called at least once
trait FnMut: FnOnce { /* ... */ } // Can be called many times
trait Fn: FnMut { /* ... */ }     // Can be called many times, and changes nothing
```

Supertraits again. Anything that has `Fn` must also have `FnMut` and `FnOnce`. This relationship is why the previous episode could say "what can be called many times can be called just once".

### Which One Should You Use?

When you write the function, choose the one that's **enough for you while asking the least of others**:

1. You'll only call it once → `FnOnce`, which accepts any closure.
2. You need to call it many times → `FnMut`.
3. You need to call it many times, and you only have a `&`, or it will be called from several places at the same time → `Fn`.

```rust,editable
fn with_message(f: impl FnOnce() -> String) {
    println!("Message: {}", f());
}

fn both(f: impl Fn(i32) -> i32) -> i32 {
    f(1) + f(2)
}

fn main() {
    let s = String::from("Hello");
    with_message(|| s); // Moving s out is fine, since it's only called once

    println!("{}", both(|x| x * 10)); // 30
}
```

### Uppercase and Lowercase

- `fn(i32) -> i32`: a function pointer, which is a **type**.
- `Fn(i32) -> i32`: a `trait`, which stands for an **ability**.

Ordinary functions have these three abilities too, so you can also pass a function's name, as in `both(double)`.

## Recap

- `Fn`, `FnMut`, and `FnOnce` are `trait`s; to accept a closure, write `impl FnMut(Parameters) -> Return`.
- In order of preference, they are `FnOnce`, `FnMut`, and `Fn`; choose the first one that's enough.
- Lowercase `fn` is a type, and uppercase `Fn` is a `trait`.
