# Associated Functions

## Goal of This Episode

Put a function under a type and call it with `::`.

## Main Text

A new robot always starts at the origin with a full battery. Writing `Robot { x: 0, y: 0, battery: 100 }` every time is a bit tedious, so we could make it a function. This function is closely tied to `Robot`, and Rust lets you put it under `Robot`:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn new() -> Robot {
        Robot { x: 0, y: 0, battery: 100 }
    }

    fn at(x: i32, y: i32) -> Robot {
        Robot { x: x, y: y, battery: 100 }
    }
}

fn main() {
    let a = Robot::new();
    let b = Robot::at(3, 7);
    println!("({}, {}) and ({}, {})", a.x, a.y, b.x, b.y);
}
```

`impl` is short for implementation. `impl Robot { ... }` means "here are the functions that belong to `Robot`". Such a function is called an **associated function**.

When you call one, you have to say whose function it is: `Robot::new()`. You can read `::` as "under", so this is "the `new` under `Robot`".

### `new` Is Only a Convention

`new` isn't special syntax. It's simply the name everyone uses for "create a new value". When you see `Something::new(...)` in a program, you can guess that it gives you a `Something`.

Now look back at the `String::new()` that we copied in Chapter 1, Episode 20. Does it make a little more sense? `String` is a type, and `new` is the function under it that creates a new value.

### Why Not an Ordinary Function?

`fn new_robot() -> Robot` would work too. The advantage of putting it in the `impl` is that **you can find it**: to see what a robot can do, just look at `impl Robot`. And every type can have its own `new` without the names clashing.

## Recap

- `impl Type { ... }` holds the functions that belong to that type.
- Call them with `Type::function()`.
- By convention, `new` creates a new value.
