# Destructuring `struct` Variants with `match`

## Goal of This Episode

Take out named fields, and mix fixed values into a pattern.

## Main Text

```rust,editable
enum Command {
    Stop,
    Move { dx: i32, dy: i32 },
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("Stop"),
        Command::Move { dx: 0, dy: 0 } => println!("Stay put"),
        Command::Move { dx: x, dy: 0 } => println!("Move horizontally by {}", x),
        Command::Move { dx, dy } => println!("Move x {}, y {}", dx, dy),
    }
}

fn main() {
    run(Command::Move { dx: 0, dy: 0 });
    run(Command::Move { dx: 5, dy: 0 });
    run(Command::Move { dx: 3, dy: -2 });
    run(Command::Stop);
}
```

On the left of the colon is the field's name. On the right, you can put one of two things:

- **A variable name**: any value matches, and it gets taken out. `dx: x` takes out the `dx` field and calls it `x`.
- **A fixed value**: only an exactly equal value matches. `dy: 0` only accepts cases where `dy` is 0.

If you want the variable to have the same name as the field, you can shorten it here too: `Command::Move { dx, dy }` is `Command::Move { dx: dx, dy: dy }`.

### Order Matters

`match` goes from top to bottom and stops at the first arm that matches. `Move { dx, dy }` accepts everything, so if it came first, the other two `Move` arms would never get a turn, and the compiler would warn you about it. So **put the special cases first and the general ones later**.

### Ordinary `struct`s Work Too

```rust,editable
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 0, y: 4 };

    match p {
        Point { x: 0, y: 0 } => println!("The origin"),
        Point { x: 0, y } => println!("On the y axis, y = {}", y),
        Point { x, y: 0 } => println!("On the x axis, x = {}", x),
        Point { x, y } => println!("({}, {})", x, y),
    }
}
```

`Point` comes in only one form, so there's no variant to check, but you can still branch on the values of its fields.

## Recap

- Take out a field with `field: variable`, which can be shortened when the names are the same.
- Restrict a field with `field: fixed value`; you can mix the two.
- Put special patterns first and general ones later.
- You can `match` on ordinary `struct`s this way too.
