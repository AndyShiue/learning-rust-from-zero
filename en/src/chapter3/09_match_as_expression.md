# `match` as an Expression

## Goal of This Episode

Have `match` produce a value.

## Main Text

Like `if`, `match` is an expression. The value of the arm that runs is the value of the whole `match`:

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

impl Direction {
    fn turn_right(self) -> Self {
        match self {
            Self::North => Self::East,
            Self::East => Self::South,
            Self::South => Self::West,
            Self::West => Self::North,
        }
    }

    fn degrees(self) -> i32 {
        match self {
            Self::North => 0,
            Self::East => 90,
            Self::South => 180,
            Self::West => 270,
        }
    }
}

fn main() {
    let d = Direction::North;
    let d = d.turn_right().turn_right();
    let angle = d.degrees();
    println!("{} degrees", angle); // 180
}
```

An `enum` can have an `impl` too. `match self { ... }` is the last expression in the function and has no semicolon after it, so its value is the return value. Methods that consist of nothing but one `match` are very common.

`d.turn_right().turn_right()` can be written in a row: the first call hands back a `Direction`, and the second is called on that.

As with `if`, the values of all the arms must have the same type.

If you put a `match` on the right side of a `let`, remember the semicolon at the end: `let x = match d { ... };`. That semicolon belongs to the `let`, not to the `match`.

## Recap

- `match` is an expression and can be used as a value, for example on the right side of a `let` or at the end of a function.
- The values of all the arms must have the same type.
- An `enum` can have an `impl` and methods too.
