# Types

## Goal of This Episode

Learn what a "type" is, and meet the three most common ones.

## Main Text

We've already used integers, text, and `true` and `false`. They're different **kinds** of values: integers can be added together, but `true` can't; the condition of an `if` can be `true`, but it can't be an integer.

The kind of a value is called its **type**. The compiler knows the type of every value, which is how it can warn you when you try to add 3 to `true`.

### Writing the Type Out

Add `: type` after the variable's name:

```rust,editable
fn main() {
    let count: i32 = 5;
    let price: f64 = 3.5;
    let is_open: bool = true;

    println!("{} {} {}", count, price, is_open);
}
```

- `i32`: an integer, which may be negative.
- `f64`: a **floating-point number**, which may have a fractional part.
- `bool`: a boolean, which is only ever `true` or `false`.

### You Usually Don't Have To

```rust,noplayground
# fn main() {
    let count = 5;      // The compiler decides this is an i32
    let price = 3.5;    // The compiler decides this is an f64
    let is_open = true; // The compiler decides this is a bool
# }
```

The compiler works out the type from the value you give it. This is called **type inference**. So even though we never wrote them in earlier episodes, every variable did have a type.

### A Type Never Changes

```rust,compile_fail
fn main() {
    let mut count = 5;
    count = 3.5; // Error: count is an integer and can't hold a floating-point number
}
```

`mut` lets you swap the **value**, not the **type**.

## Recap

- A **type** is the kind of a value, and it decides what you can do with that value.
- `i32` is an integer, `f64` is a floating-point number, and `bool` is `true` or `false`.
- You can annotate a type with `let x: i32 = 5;`, but the compiler usually works it out on its own.
- `mut` lets you change the value, not the type.
