# Arithmetic Operators

## Goal of This Episode

Add, subtract, multiply, and divide in a program, and find remainders.

## Main Text

### Five Operations

```rust,editable
fn main() {
    let a = 10;
    let b = 3;

    println!("{} + {} = {}", a, b, a + b); // 13
    println!("{} - {} = {}", a, b, a - b); // 7
    println!("{} * {} = {}", a, b, a * b); // 30
    println!("{} / {} = {}", a, b, a / b); // 3
    println!("{} % {} = {}", a, b, a % b); // 1
}
```

Keyboards have no × or ÷ key, so multiplication is written `*` and division is written `/`.

One `println!` can contain several `{}`, and the values after it fill them in order: the first `{}` is `a`, the second is `b`, and the third is the result.

### Why Is 10 Divided by 3 Equal to 3?

`10` and `3` are both integers, so Rust performs **integer division**: the fractional part is simply dropped, not rounded. To get `3.333...`, you need numbers with a decimal point, which Episode 16 covers.

### `%`: The Remainder

There are three 3s in 10, with 1 left over. That 1 is the remainder. `%` is handier than you might think: if a number divided by 2 leaves a remainder of 0, it's even; if it leaves 1, it's odd.

### Negative Numbers

Put a `-` in front of a number to make it negative. You can also put `-` in front of a variable to flip its sign:

```rust,editable
fn main() {
    let a = -7;
    println!("{}", a);  // -7
    println!("{}", -a); // 7
}
```

## Recap

- There are five arithmetic operators: `+`, `-`, `*`, `/`, and `%`.
- Dividing two integers drops the fractional part, so `10 / 3` is `3`.
- `%` gives the remainder, so `10 % 3` is `1`.
- Multiple `{}` in a `println!` match the values after it, in order.
