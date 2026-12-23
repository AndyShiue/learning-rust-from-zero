# `enum` with Tuple Variants

## Goal of This Episode

Let the variants of an `enum` carry data.

## Main Text

A robot receives commands: stop, wait for a few seconds, move some distance. "Stop" needs no further information, but "wait" needs to know how many seconds, and "move" needs to know where and how far.

Each variant of an `enum` can carry data of its own:

```rust,editable
enum Command {
    Stop,
    Wait(i32),      // Carries one number: the seconds
    Move(i32, i32), // Carries two numbers: the x and y distances
}

fn main() {
    let _a = Command::Stop;
    let _b = Command::Wait(5);
    let _c = Command::Move(3, -2);
    println!("Three commands are ready");
}
```

It's written like a tuple, so it's called a **tuple variant**. Whichever variant they are, `_a`, `_b`, and `_c` all have type `Command`, so they can go into the same array or be passed to the same function.

### Why Not Use a `struct`?

Suppose we wrote it like this:

```rust,noplayground
struct Command {
    kind: i32, // 0 is stop, 1 is wait, 2 is move
    seconds: i32,
    dx: i32,
    dy: i32,
}
#
# fn main() {}
```

For "stop", what should go into `seconds`, `dx`, and `dy`? 0? And what if someone forgets to check `kind` and uses a `seconds` they shouldn't have?

With an `enum`, these problems don't exist: `Stop` simply has no seconds to take. **Each case carries only the data it needs**.

To take the data out, you first have to determine which variant it is, so we'll need `match` again. We'll look at one more way of writing variants, then learn how to get at the data.

## Recap

- A variant can carry data: define it as `Wait(i32)`, and create it with `Command::Wait(5)`.
- Each variant can carry different data, or none.
- Whichever variant it is, the type is the same.
