# Compound Assignment Operators

## Goal of This Episode

Update a variable's value with a shorter notation.

## Main Text

### First, Understand `x = x + 5`

```rust,editable
fn main() {
    let mut x = 10;
    x = x + 5;
    println!("{}", x); // 15
}
```

If you read `=` as the equals sign from math, this line could never be true. But in a program, `=` gives a value, and the order is to **work out the right side first, then put the result into the left side**:

1. On the right, `x + 5` uses the current `x` and gives 15.
2. That 15 is put back into `x`.

### The Short Form

"Take a variable, calculate with it, and store the result back" is so common that it has a short form:

| Short form | Same as |
|------|--------|
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 5` | `x = x * 5` |
| `x /= 5` | `x = x / 5` |
| `x %= 5` | `x = x % 5` |

```rust,editable
fn main() {
    let mut coins = 20;
    coins -= 3; // 17
    coins *= 2; // 34
    coins /= 4; // 8, integer division
    coins %= 3; // 2
    println!("{}", coins);
}
```

All of these change the variable's value, so the variable must be declared with `let mut`.

## Recap

- `=` works out the right side first, then puts the result into the left side.
- `x += 5` means `x = x + 5`, and the other operators have matching short forms.
- The variable must be `let mut`.
