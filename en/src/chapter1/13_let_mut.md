# `let mut`

## Goal of This Episode

Learn that variables can't be changed by default, and that you need `mut` if you want to change one.

## Main Text

This program looks perfectly normal, yet it doesn't compile:

```rust,compile_fail
fn main() {
    let x = 5;
    x = 10; // Error: x can't be given a new value
    println!("{}", x);
}
```

In Rust, variables are **immutable by default**: once given a value, they can't be switched to another one.

### Say So If You Want to Change It

Add `mut`, which is short for mutable, meaning "can be changed":

```rust,editable
fn main() {
    let mut x = 5;
    println!("It was {}", x);
    x = 10;
    println!("Now it is {}", x);
}
```

Declare it with `let mut` the first time. After that, just write `x = new value;` without another `let`.

### Why Go to the Trouble?

Imagine you're reading a very long program. When you see `let price = 100;`, you know right away that `price` will still be 100 several hundred lines later. When you see `let mut price = 100;`, you know to look out for the place where it changes.

The writer types three extra letters, and the reader saves a lot of effort. Many parts of Rust are designed this way: **it doesn't forbid you from doing something, but it wants you to say so clearly**.

## Recap

- Variables are **immutable** by default; once given a value, they can't be changed.
- Only variables declared with `let mut` can be changed.
- To change one, just write `x = new value;` without another `let`.
