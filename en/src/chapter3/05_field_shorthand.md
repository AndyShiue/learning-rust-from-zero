# Field Shorthand

## Goal of This Episode

Avoid writing a name twice when a field and a variable share it.

## Main Text

Our earlier `at` contained something like this:

```rust,ignore
Robot { x: x, y: y, battery: 100 }
```

The `x` to the left of the colon is **the field's name**, and the `x` to the right is **a variable**. When the two happen to be the same, writing it once is enough:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn at(x: i32, y: i32) -> Self {
        Self { x, y, battery: 100 }
    }
}

fn main() {
    let robot = Robot::at(3, 7);
    println!("({}, {}), battery {}", robot.x, robot.y, robot.battery);
}
```

`Self { x, y, battery: 100 }` means: the `x` field takes the value of the variable `x`, the `y` field takes the value of the variable `y`, and `battery` is 100.

This is called **field shorthand**, and it's extremely common. Because of it, people writing a `new` will deliberately give the parameters the same names as the fields.

What counts is the **name**, not the order. `Self { y, x, battery: 100 }` is just as correct.

## Recap

- When a variable and a field have the same name, `field: variable` can be shortened to `field`.
- They're matched by name, regardless of order.
