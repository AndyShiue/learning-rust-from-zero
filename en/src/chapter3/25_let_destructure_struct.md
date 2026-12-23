# Destructuring `struct`s with `let`

## Goal of This Episode

Take a `struct` apart in a `let`.

## Main Text

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };

    let Robot { x, y, battery } = robot;
    println!("({}, {}), battery {}", x, y, battery);
}
```

One line creates three variables. It's written exactly like the patterns in a `match`, so everything we've learned works here:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

struct Color(u8, u8, u8);

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };
    let Robot { battery: power, .. } = robot; // Rename one field, ignore the others
    println!("{}", power);

    let Color(red, _, _) = Color(255, 165, 0);
    println!("{}", red);
}
```

When you only need one field, `let power = robot.battery;` is enough. Destructuring suits cases where you need several fields and don't want to keep writing `robot.`.

## Recap

- `let Type { field, ... } = value;` splits a `struct` into variables.
- You can rename fields, and you can ignore the others with `..`.
- For a tuple `struct`, write `let Color(r, g, b) = value;`.
