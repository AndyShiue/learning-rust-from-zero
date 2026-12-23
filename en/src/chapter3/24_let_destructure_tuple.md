# Destructuring Tuples with `let`

## Goal of This Episode

Take a tuple apart directly in a `let`.

## Main Text

`match` isn't the only place for patterns. Starting with this episode, let's look at the others.

```rust,editable
fn min_max(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let (min, max) = min_max(7, 3);
    println!("The smaller is {}, the larger is {}", min, max);
}
```

`let (min, max) = ...` splits the returned tuple straight into two variables, which is much clearer than `result.0` and `result.1`.

The left side of a `let` has in fact been a pattern all along. Our usual `let x = 5;` is just the simplest kind: a variable name that accepts anything.

### `_` and `..` Work Too

```rust,editable
fn main() {
    let (_, second, _) = (1, 2, 3);
    let (first, ..) = (10, 20, 30, 40);
    println!("{} {}", second, first); // 2 10
}
```

### `mut` Belongs to the Variable

```rust,editable
fn main() {
    let (mut a, b) = (1, 2);
    a += 10;
    println!("{} {}", a, b); // 11 2
}
```

`a` can be changed and `b` can't; each one is separate. `mut` says "this **variable** may be given another value" and has nothing to do with the value's type. So you can add `mut` anywhere a variable is created, including `match` arms, `for`, and function parameters:

```rust,editable
fn countdown(mut n: i32) {
    while n > 0 {
        println!("{}", n);
        n -= 1;
    }
}

fn main() {
    countdown(3);
}
```

## Recap

- The left side of a `let` is a pattern, so it can take a tuple apart directly.
- `_` and `..` both work there.
- `mut` applies to a variable, and each variable decides for itself; you can add it to function parameters too.
