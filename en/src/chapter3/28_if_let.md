# `if let`

## Goal of This Episode

Use a shorter form when only one case matters.

## Main Text

If you only want to handle `Wait` and don't care about the rest, `match` leaves you with an extra line that means nothing:

```rust,ignore
match command {
    Command::Wait(seconds) => println!("Wait {} seconds", seconds),
    _ => {}
}
```

Use `if let` instead:

```rust,editable
enum Command {
    Stop,
    Wait(i32),
}

fn run(command: Command) {
    if let Command::Wait(seconds) = command {
        println!("Wait {} seconds", seconds);
    }
}

fn main() {
    run(Command::Wait(5));
    run(Command::Stop); // Prints nothing
}
```

Read it as "**if** `command` matches `Command::Wait(seconds)`, do what's in the braces". `seconds` is only valid inside the braces.

There's a single `=` in the middle, because it isn't asking whether two things are equal. As with `let`, it tries to fit the value on the right into the pattern on the left.

To do something else when it doesn't match, add an `else`:

```rust,editable
enum Command {
    Stop,
    Wait(i32),
}

fn main() {
    let command = Command::Stop;

    if let Command::Wait(seconds) = command {
        println!("Wait {} seconds", seconds);
    } else {
        println!("No need to wait");
    }
}
```

### `if let` or `match`?

`if let` is shorter, but the compiler won't check whether you've missed other variants. Use `if let` when only one case matters, and `match` when every case needs handling.

### Inside a Guard

The guard of a `match` arm can use `if let` too, meaning "and it must also match this other pattern":

```rust,editable
enum Lookup {
    Found(i32),
    Missing,
}

fn price_of(id: i32) -> Lookup {
    match id {
        1 => Lookup::Found(30),
        2 => Lookup::Found(120),
        _ => Lookup::Missing,
    }
}

fn main() {
    for id in [1, 2, 3] {
        match id {
            n if let Lookup::Found(price) = price_of(n) => {
                println!("Item {} costs {} dollars", n, price);
            }
            n => println!("There's no item {}", n),
        }
    }
}
```

This form is less common, so being able to read it is enough.

## Recap

- `if let pattern = value { ... }` runs only if the value matches.
- You can add an `else`.
- Use `if let` when only one case matters, and `match` when every case needs handling.
- `if let` works in guards too.
