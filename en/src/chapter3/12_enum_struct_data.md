# `enum` with `struct` Variants

## Goal of This Episode

Let a variant carry named fields.

## Main Text

In `Command::Move(3, -2)`, which number is x and which is y? As with a `struct`, we can give them names:

```rust,editable
enum Command {
    Stop,
    Wait(i32),
    Move { dx: i32, dy: i32 },
}

fn main() {
    let _a = Command::Move { dx: 3, dy: -2 };

    let dx = 0;
    let dy = 5;
    let _b = Command::Move { dx, dy }; // Field shorthand works here too

    let _c = Command::Wait(5);
    let _d = Command::Stop;
    println!("The commands are ready");
}
```

This is called a **`struct` variant**. One `enum` can mix all three forms:

- No data needed: `Stop`.
- The meaning is obvious: `Wait(i32)`.
- Order alone would be confusing: `Move { dx: i32, dy: i32 }`.

Pause here for a moment and look at this `enum`. Without having seen any other code, you already know what this robot can do and what information each action needs. This is why reading a program often starts with its types.

## Recap

- A variant can carry named fields: `Move { dx: i32, dy: i32 }`.
- You create one the same way as a `struct`, and field shorthand works too.
- One `enum` can mix different forms of variants.
