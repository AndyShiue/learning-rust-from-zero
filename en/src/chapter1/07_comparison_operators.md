# Comparison Operators

## Goal of This Episode

Compare two values and get "true" or "false".

## Main Text

The operations in the last two episodes all produced numbers. The ones in this episode produce `true` or `false`:

```rust,editable
fn main() {
    println!("{}", 3 < 5);  // true
    println!("{}", 3 > 5);  // false
    println!("{}", 5 == 5); // true
    println!("{}", 5 != 5); // false
}
```

There are six of them:

| Operator | Meaning | Example | Result |
|--------|------|------|------|
| `==` | equal to | `5 == 5` | `true` |
| `!=` | not equal to | `5 != 3` | `true` |
| `<` | less than | `3 < 5` | `true` |
| `>` | greater than | `10 > 7` | `true` |
| `<=` | less than or equal to | `5 <= 5` | `true` |
| `>=` | greater than or equal to | `8 >= 10` | `false` |

### One Equals Sign or Two

- `=` **gives a value**: `let x = 5;` makes `x` stand for 5.
- `==` **asks a question**: `x == 5` asks "is `x` equal to 5?"

These two are very easy to mix up when typing, so watch for the difference when you read code as well.

### You Can Keep the Result

```rust,editable
fn main() {
    let temperature = 32;
    let is_hot = temperature > 30;
    println!("{}", is_hot); // true
}
```

`true` and `false` are values, just like numbers, so you can give them names.

## Recap

- There are six comparison operators: `==`, `!=`, `<`, `>`, `<=`, and `>=`.
- The result is `true` or `false`.
- `=` gives a value, and `==` compares.
