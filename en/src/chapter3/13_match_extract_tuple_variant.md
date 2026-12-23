# Destructuring Tuple Variants with `match`

## Goal of This Episode

Take the data out of a variant with `match`.

## Main Text

```rust,editable
enum Command {
    Stop,
    Wait(i32),
    Move(i32, i32),
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("Stop"),
        Command::Wait(seconds) => println!("Wait {} seconds", seconds),
        Command::Move(dx, dy) => println!("Move x {}, y {}", dx, dy),
    }
}

fn main() {
    run(Command::Move(3, -2));
    run(Command::Wait(5));
    run(Command::Stop);
}
```

The pattern `Command::Wait(seconds)` does two things at once:

1. **Checks**: is `command` a `Wait`?
2. **Takes out**: if so, take out the number inside and call it `seconds`.

`seconds` is a new variable created on the spot. You can name it whatever you like, and it's only valid in this arm.

Compare creating with taking out, and you'll see that they look exactly alike, only going in opposite directions:

```ignore
Command::Wait(5)          create: put 5 in
Command::Wait(seconds)    take out: get what's inside and call it seconds
```

Taking a combined value apart and pulling out the pieces inside is called **destructuring**.

### You Can't Take Data That Isn't There

In the arm for `Stop`, there's no way at all to get the seconds, because there aren't any. You must confirm which variant it is before you can touch the data inside. The syntax itself enforces this order, so you couldn't forget to check even if you tried.

## Recap

- Writing a variable name in a pattern takes out the data at that position.
- `Command::Wait(seconds)` checks the variant and takes out its data at the same time.
- Taking out has the same shape as creating, in the opposite direction; this is called **destructuring**.
