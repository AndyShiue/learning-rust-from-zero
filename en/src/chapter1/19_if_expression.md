# `if` as an Expression

## Goal of This Episode

Let `if` produce a value directly.

## Main Text

We want `price` to have a different value depending on a condition. With what we've learned, it looks like this:

```rust,editable
fn main() {
    let is_student = true;
    let price;

    if is_student {
        price = 80;
    } else {
        price = 100;
    }

    println!("{}", price);
}
```

There's a more direct way:

```rust,editable
fn main() {
    let is_student = true;
    let price = if is_student { 80 } else { 100 };
    println!("{}", price);
}
```

The whole `if ... else ...` becomes a single value, 80 if the condition is true and 100 if it isn't, and that value goes to `price`.

Code that produces a value is called an **expression**. `5`, `2 + 3`, and `x > 0` are all expressions, and in Rust, so is `if`.

### No Semicolon after the Value

There's no semicolon after `80` or `100`. If the last thing inside a pair of braces has **no semicolon**, it becomes the value of those braces. Add a semicolon, and the meaning changes to "calculate it, then throw it away", so the outside can no longer get it.

This rule holds throughout Rust. We'll use it again in Chapter 2, Episode 8, when we write functions.

### Both Sides Must Have the Same Type

```rust,compile_fail
fn main() {
    let is_student = true;
    let price = if is_student { 80 } else { "full price" }; // Error: different types
}
```

`price` can only have one type. It can't be an integer some of the time and a string at other times.

For the same reason, an `if` used as a value normally needs an `else`. Otherwise, there would be no value to give when the condition is false.

## Recap

- `if ... else ...` is an **expression**, so it can go directly on the right side of `let x =`.
- The last thing inside the braces, if it has no semicolon, is their value.
- Both sides must have the same type.
