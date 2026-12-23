# Nested Pattern Matching

## Goal of This Episode

See through several layers of data with one pattern.

## Main Text

Types can be nested, and so can patterns:

```rust,editable
enum Direction {
    Left,
    Right,
}

enum Command {
    Stop,
    Turn(Direction),
    Move { to: (i32, i32), fast: bool },
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("Stop"),
        Command::Turn(Direction::Left) => println!("Turn left"),
        Command::Turn(Direction::Right) => println!("Turn right"),
        Command::Move { to: (0, 0), .. } => println!("Back to the origin"),
        Command::Move { to: (x, y), fast: true } => println!("Dash to ({}, {})", x, y),
        Command::Move { to: (x, y), fast: false } => println!("Walk to ({}, {})", x, y),
    }
}

fn main() {
    run(Command::Turn(Direction::Left));
    run(Command::Move { to: (0, 0), fast: true });
    run(Command::Move { to: (3, 4), fast: true });
    run(Command::Move { to: (1, 2), fast: false });
    run(Command::Turn(Direction::Right));
    run(Command::Stop);
}
```

There's no new syntax here. We've only put patterns we already know inside another pattern.

When you meet a long pattern, **read it from the outside in**. Take `Command::Move { to: (x, y), fast: true }`:

1. Is it a `Move`?
2. `to` is a tuple; call the two values inside it `x` and `y`.
3. `fast` must be `true`.

It only matches if all of this holds. Whatever shape the data has, the pattern has the same shape.

Without nesting, we'd have to write another `match d` inside an arm for `Turn(d)`. Both work, but when there aren't many cases, flattening them into one level is easier to read.

## Recap

- Patterns can be nested, and their shape mirrors the data.
- Read them from the outside in; every layer has to match.
- `_`, `..`, ranges, and fixed values from earlier episodes can all go inside.
