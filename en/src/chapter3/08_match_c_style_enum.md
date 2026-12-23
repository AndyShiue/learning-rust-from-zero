# `match` on C-style `enum`s

## Goal of This Episode

Do different things depending on which variant an `enum` is.

## Main Text

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let d = Direction::East;

    match d {
        Direction::North => println!("Go up"),
        Direction::East => println!("Go right"),
        Direction::South => println!("Go down"),
        Direction::West => println!("Go left"),
    }
}
```

After `match` comes the value to check. Each line inside the braces is a branch, called an **arm**: on the left of `=>` is "what it looks like", and on the right is "then do this". Rust looks from top to bottom, runs the first arm that matches, and then leaves. This prints "Go right".

What's on the left of `=>` is called a **pattern**, and comparing this way is called **pattern matching**. Later you'll see that patterns can do far more than you might expect.

### You Can't Leave Any Out

```rust,compile_fail
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let d = Direction::East;

    match d { // Error: South and West aren't handled
        Direction::North => println!("Go up"),
        Direction::East => println!("Go right"),
    }
}
```

A `match` must handle **every possibility**. If you miss one, it doesn't compile, and the compiler tells you exactly which ones you missed.

This is especially useful when you change a program. Suppose you later add `Up` and `Down` to `Direction`. Every `match` that doesn't handle them yet turns into a compile error, which amounts to an automatic list of "places that still need changing". A long chain of `if` and `else if` gives you nothing like that.

## Recap

- `match value { pattern => what to do, ... }` goes from top to bottom and runs the first arm that matches.
- What's on the left of `=>` is called a pattern.
- A `match` must cover every possibility; missing one is a compile error.
