# Multiple Values with `|`

## Goal of This Episode

Send several cases to the same arm.

## Main Text

```rust,editable
fn main() {
    let month = 2;

    let days = match month {
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    };

    println!("Month {} has {} days", month, days);
}
```

Read `|` as "or". `4 | 6 | 9 | 11` matches if the value is any one of them.

Any patterns can be joined with `|`, including `enum` variants and ranges:

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn is_vertical(d: Direction) -> bool {
    match d {
        Direction::North | Direction::South => true,
        Direction::East | Direction::West => false,
    }
}

fn is_letter(c: char) -> bool {
    match c {
        'a'..='z' | 'A'..='Z' => true,
        _ => false,
    }
}

fn main() {
    println!("{}", is_vertical(Direction::South)); // true
    println!("{}", is_vertical(Direction::East));  // false
    println!("{}", is_letter('7'));                // false
}
```

Don't confuse it with the `||` used in conditions: a pattern has **one** vertical bar, and an `if` condition has **two**.

## Recap

- Join several patterns with `|`, and the arm runs if any one of them matches.
- It can be combined with variants and ranges.
- Patterns use `|`, and conditions use `||`.
