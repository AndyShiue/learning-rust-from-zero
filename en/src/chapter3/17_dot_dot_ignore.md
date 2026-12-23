# Ignoring Multiple Values with `..`

## Goal of This Episode

Ignore all the remaining fields at once.

## Main Text

When a `struct` has many fields but you only want to look at one, use `..`:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
    speed: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 0, speed: 2 };

    match robot {
        Robot { battery: 0, .. } => println!("Out of battery"),
        Robot { battery, .. } => println!("{}% battery left", battery),
    }
}
```

`..` means "I don't care about the other fields". Without it, you'd have to list every field, and missing one wouldn't compile.

It works for the variants of an `enum` too. For example, `Command::Move { .. }` means "any `Move` will do, whatever's inside".

### In a Tuple

```rust,editable
fn main() {
    let scores = (90, 85, 78, 92, 88);

    match scores {
        (first, .., last) => println!("First subject {}, last subject {}", first, last),
    }
}
```

`..` can go at the start, in the middle, or at the end, but only once in a tuple. If you wrote `(.., x, ..)`, Rust wouldn't know which value you wanted.

### `_` and `..`

- `_`: ignores **one**.
- `..`: ignores **everything that's left**, however many there are, even zero.

## Recap

- `..` ignores the remaining fields or positions.
- It works in `struct`s, tuples, and the variants of an `enum`.
- It can only appear once at each level.
