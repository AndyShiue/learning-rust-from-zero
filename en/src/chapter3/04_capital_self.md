# Capital `Self`

## Goal of This Episode

Use `Self` in place of the type's name inside an `impl`.

## Main Text

In the last episode, the name `Robot` kept appearing inside `impl Robot`. Inside an `impl`, you can write `Self`, with a capital S, instead:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn new() -> Self {
        Self { x: 0, y: 0, battery: 100 }
    }

    fn recharge(self) -> Self {
        Self { x: self.x, y: self.y, battery: 100 }
    }
}

fn main() {
    let robot = Robot { x: 2, y: 5, battery: 13 };
    let robot = robot.recharge();
    println!("({}, {}) battery {}", robot.x, robot.y, robot.battery);
    println!("{}", Robot::new().battery);
}
```

Inside `impl Robot`, `Self` is `Robot`. When a type's name is long, or might change later, this saves some trouble.

Don't mix up the two:

- `Self` (capital) is a **type**, which here is `Robot`.
- `self` (lowercase) is a **value**: the robot the method was called on.

You can read `fn recharge(self) -> Self` as "take a robot, hand back another one of the same type".

## Recap

- Inside an `impl`, `Self` stands for the type being implemented.
- `Self` is a type, and `self` is a value.
