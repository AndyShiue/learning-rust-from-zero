# Methods

## Goal of This Episode

Write functions that act on a particular value and are called with `.`.

## Main Text

We call `Robot::new()` when there's no robot yet. If we already have one and want to ask it "how far are you from the origin?", we use a **method**:

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn new() -> Robot {
        Robot { x: 0, y: 0, battery: 100 }
    }

    fn walk(self, dx: i32, dy: i32) -> Robot {
        Robot {
            x: self.x + dx,
            y: self.y + dy,
            battery: self.battery - 1,
        }
    }

    fn is_home(self) -> bool {
        self.x == 0 && self.y == 0
    }
}

fn main() {
    let robot = Robot::new();
    let robot = robot.walk(3, 2);
    let robot = robot.walk(-3, -2);
    println!("Back at the origin? {}", robot.is_home()); // true
}
```

The difference from the last episode is the first parameter, `self`. It stands for "**the value this method was called on**".

`robot.walk(3, 2)` puts the `robot` before the `.` into `self`, 3 into `dx`, and 2 into `dy`. That's why the definition has three parameters but you only put two values in the parentheses.

### `::` or `.`?

| | Associated function | Method |
|---|---|---|
| First parameter | Not `self` | `self` |
| How to call it | `Robot::new()` | `robot.is_home()` |
| Used for | Something related to the type, when no value is needed yet | Doing something with a particular value |

You've actually been using methods for a while: `input.trim()` is one.

### `self` Uses Up the Value

The methods in this chapter all take `self`, which has a particular effect: after the call, the original variable **can't be used anymore**. If you wrote `robot.is_home()` a second time after the first, it wouldn't compile.

That's why `walk` hands back a new robot, which we then catch by shadowing. Why the value gets used up, and how to avoid it, is the topic of the whole of Chapter 4, and Chapter 4, Episode 11 gives the answer.

## Recap

- A function whose first parameter is `self` is called a method, and you call it with `value.method()`.
- The value before the `.` automatically becomes `self`, so you don't write it in the parentheses.
- A method that takes `self` uses up the value; the original variable can't be used after the call.
