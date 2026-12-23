# Operator Precedence

## Goal of This Episode

Know which operation goes first when a line has several, and how to change the order with parentheses.

## Main Text

Guess what this line prints, then run it:

```rust,editable
fn main() {
    println!("{}", 2 + 3 * 4);
}
```

The answer is **14**, not 20. Just like in math, Rust does **multiplication and division before addition and subtraction**: `3 * 4` gives 12 first, and then 2 is added. The remainder operator `%` has the same priority as multiplication and division.

### Choosing the Order with Parentheses

```rust,editable
fn main() {
    println!("{}", (2 + 3) * 4);
}
```

What's inside the parentheses goes first, so this is `5 * 4`, which is **20**.

You can also add parentheses purely for readability, even when they don't change the result. `2 + (3 * 4)` and `2 + 3 * 4` are exactly the same, but the first one shows the order at a glance. Nobody will complain about an extra pair of parentheses.

## Recap

- Multiplication and division (including `%`) come before addition and subtraction.
- What's inside parentheses `()` goes first.
- When the order isn't obvious, add parentheses to make it easy to read.
