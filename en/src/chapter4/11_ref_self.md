# `self` vs `&self` vs `&mut self`

## Goal of This Episode

Choose the right way for a method to receive its value.

## Main Text

The methods in Chapter 3 all took `self`, so a single call used up the value. Now that we know about borrowing, we can finally fix that:

```rust,editable
struct Robot {
    name: String,
    battery: i32,
}

impl Robot {
    fn new(name: String) -> Self {
        Self { name, battery: 100 }
    }

    // Only looks
    fn is_tired(&self) -> bool {
        self.battery < 20
    }

    // Makes changes
    fn work(&mut self, hours: i32) {
        self.battery -= hours * 10;
    }

    // Takes it apart; the robot is no longer needed
    fn dismantle(self) -> String {
        self.name
    }
}

fn main() {
    let mut robot = Robot::new(String::from("Tin"));

    println!("Tired? {}", robot.is_tired()); // false
    robot.work(9);
    println!("Tired? {}", robot.is_tired()); // true

    let name = robot.dismantle();
    println!("Goodbye, {}", name);
    // robot.work(1); // Uncomment this and it fails: robot has been taken apart
}
```

The three forms are the three ways of passing values that we've already learned:

| Form | Meaning | After the call |
|---|---|---|
| `&self` | Borrow to look | Still usable, contents unchanged |
| `&mut self` | Borrow to change | Still usable, contents may have changed |
| `self` | Take ownership | Can't be used anymore |

### How to Choose

Ask yourself these questions in order:

1. Does it only need to read data? → `&self`. This is the most common one.
2. Does it need to make changes? → `&mut self`.
3. Is there no point in keeping the value once it's done? → `self`.

`dismantle` moves `name` out and gives it to you, so the robot isn't complete anymore. That's a good reason to use `self`.

### No Need to Add `&` When Calling

We didn't write `robot.is_tired()` as `(&robot).is_tired()`. Rust looks at what the method wants and borrows for you.

Ordinary parameters don't get this treatment; where a `&` is needed, you still have to write it.

### A Signature Tells You a Lot

When you read someone else's program, you can look at just this one line:

```rust,ignore
fn work(&mut self, hours: i32)
```

Without seeing the body, you know that it changes the value itself, needs an integer, and has nothing to give you. The signature of `Clone` is `fn clone(&self) -> Self`, which shows that it only borrows the original value and hands back a new one, so you can clone the same value many times.

Ordinary functions involve the same choice: `&T` to read, `&mut T` to change, and `T` to take the value away.

## Recap

- `&self` borrows to read, `&mut self` borrows to change, and `self` takes ownership.
- Prefer them in this order: `&self`, `&mut self`, `self`.
- When you call a method with `.`, Rust adds the `&` or `&mut` it needs.
- The signature itself tells you how a function will treat your data.
