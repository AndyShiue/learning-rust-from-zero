# `enum` (C-style)

## Goal of This Episode

Define a type that "can only be one of these".

## Main Text

A robot can only face four directions. If we used numbers, 0 could be north, 1 could be east... then what would 7 be? The compiler wouldn't stop you from writing a meaningless 7.

An `enum` (short for enumeration) lets you list every possibility:

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let _a = Direction::North;
    let _b: Direction = Direction::West;
    println!("Both directions are ready");
}
```

`Direction` is a new type whose value can only be one of these four. Each possibility is called a **variant**. You write one as `Type::Variant`, and the `::` means the same as last time: "the `North` under `Direction`".

This way, a direction that doesn't exist can't even be written. **Making wrong states impossible to write** is a very important design idea in Rust.

(The "C-style" in the title means that every variant is just a name, and doesn't carry any other data. That's what an `enum` is like in C, a programming language with a long history. In Rust, an `enum` can carry data too, which Episode 11 introduces.)

### `struct` versus `enum`

- `struct`: has **all of these**. A robot has an x, **and** a y, **and** a battery level.
- `enum`: is **one of these**. A direction is north, **or** east, **or** south, **or** west.

When you design a type, first ask yourself whether it's "and" or "or". That usually tells you which one to use.

### Can We Compare Them with `==`?

```rust,compile_fail
enum Direction {
    North,
    South,
}

fn main() {
    let d = Direction::North;
    if d == Direction::North { // Error: Direction can't be compared with == yet
        println!("Facing north");
    }
}
```

By default, types you define yourself can't be compared with `==`, and they can't be printed either. To find out which one a value is, use `match`, which is coming up in the next episode.

## Recap

- `enum Name { Variant, ... }` defines a type that's "one out of several".
- Create a value with `Type::Variant`.
- A `struct` is "all of these", and an `enum` is "one of these".
- When every possibility is listed, senseless values can't be written.
