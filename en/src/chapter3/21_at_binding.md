# `@` Bindings

## Goal of This Episode

Check a range and keep the value at the same time.

## Main Text

There's a small annoyance when you match against a range:

```rust,ignore
match age {
    0..=12 => println!("Child ticket"), // So how old are they?
    _ => println!("Full-price ticket"),
}
```

`0..=12` only checks; it doesn't take the value out. Replace it with a variable name `n`, and you get the value, but then nothing is checked. If you want both, use `@`:

```rust,editable
fn main() {
    let age = 8;

    match age {
        n @ 0..=12 => println!("Age {}, child ticket", n),
        n @ 65.. => println!("Age {}, senior ticket", n),
        n => println!("Age {}, full-price ticket", n),
    }
}
```

Read `n @ 0..=12` as "if it matches `0..=12`, call it `n`". The name is on the left, and the pattern to match is on the right.

In this example, the value we match on was already called `age`, so we could have used `age` directly. You really need `@` when the value is **hidden inside something**:

```rust,editable
enum Command {
    SetVolume(i32),
    Mute,
}

fn run(command: Command) {
    match command {
        Command::SetVolume(v @ 0..=100) => println!("Volume set to {}", v),
        Command::SetVolume(v) => println!("{} is out of range", v),
        Command::Mute => println!("Muted"),
    }
}

fn main() {
    run(Command::SetVolume(72));
    run(Command::SetVolume(999));
    run(Command::Mute);
}
```

When combining it with `|`, add parentheses: `n @ (1 | 3 | 5)`. Otherwise the `@` only applies to the first one.

## Recap

- `name @ pattern` checks the pattern and, if it matches, gives the value a name.
- It's for when you need both to "limit the range" and to "know what the value is".
- If there's a `|` on the right, wrap it in parentheses.
