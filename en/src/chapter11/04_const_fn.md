# `const fn`

## Goal of This Episode

Have a function work out its answer at compile time.

## Main Text

The value of a constant must be known at compile time, so it can't call ordinary functions:

```rust,editable
const fn minutes_to_seconds(m: u32) -> u32 {
    m * 60
}

const TIMEOUT: u32 = minutes_to_seconds(5);

fn main() {
    println!("{}", TIMEOUT);

    let m = 3;
    println!("{}", minutes_to_seconds(m)); // Works normally too
}
```

Putting `const` in front of `fn` says that "this function **can** run at compile time". The compiler works out the value of `TIMEOUT`, and the executable simply contains 300.

A `const fn` is still an ordinary function as well, and can be called at run time as usual.

### What Can It Do?

At compile time, there are no files, no keyboard, and no user, so it can only do pure calculations. `if`, `match`, `while`, `loop`, and calls to other `const fn`s are all fine. `println!`, reading files, and calling ordinary functions aren't. For now, `for` doesn't work either, because behind the scenes it has to call the methods of `Iterator`. When you need repetition, you can use `while`.

As new versions of Rust come out, more and more becomes possible. If you write something that isn't allowed, the compiler will tell you.

### Checked at Compile Time

When a calculation happens at compile time, a panic becomes a **compile error**:

```rust,compile_fail
const fn checked(percent: u32) -> u32 {
    if percent > 100 {
        panic!("the percentage can't be over 100");
    }
    percent
}

const VOLUME: u32 = checked(150); // Error: discovered at compile time

fn main() {
    println!("{}", VOLUME);
}
```

### `const` Blocks

To force a calculation in the middle of ordinary code to be done at compile time, you can use `const { }`:

```rust,editable
fn main() {
    let size = const { 24 * 60 * 60 };
    println!("{}", size);
}
```

## Recap

- A `const fn` can run at compile time, and can also be used as an ordinary function.
- The value of a constant can be worked out by calling a `const fn`.
- A panic in a compile-time calculation becomes a compile error.
