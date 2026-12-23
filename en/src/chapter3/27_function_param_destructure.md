# Destructuring in Function Parameters

## Goal of This Episode

Take values apart right in the parameters, and learn which patterns are allowed there.

## Main Text

Function parameters are patterns too:

```rust,editable
fn distance_squared((x1, y1): (i32, i32), (x2, y2): (i32, i32)) -> i32 {
    let dx = x2 - x1;
    let dy = y2 - y1;
    dx * dx + dy * dy
}

fn main() {
    println!("{}", distance_squared((0, 0), (3, 4))); // 25
}
```

On the left of the colon is a pattern, and on the right is a type. In the usual `x: i32`, the left side just happens to be a single name. For the caller, nothing changes; you still pass in tuples.

### Not Every Pattern Is Allowed

```rust,compile_fail
enum Command {
    Stop,
    Wait(i32),
}

fn main() {
    let command = Command::Stop;
    let Command::Wait(seconds) = command; // Error: it might not be a Wait
    println!("{}", seconds);
}
```

`(x, y)` is certain to fit any tuple with two values. But `Command::Wait(seconds)` might not fit: if `command` is a `Stop`, what should `seconds` be?

- A pattern that **always succeeds** is called **irrefutable**, such as `x`, `(a, b)`, or `Point { x, y }`.
- A pattern that **may fail** is called **refutable**, such as `Command::Wait(s)`, `0`, or `1..=5`.

`let`, `for`, and function parameters have no way of saying "what to do if it doesn't match", so they only accept patterns that always succeed.

Whether a pattern can fail depends on the type. `[first, ..]` always succeeds for an array of length 3, but it may fail for a slice, because a slice may be empty.

So does a pattern that may fail have to go in a `match`? The next three episodes have the answer.

## Recap

- A function parameter can be written as `pattern: Type`.
- `let`, `for`, and function parameters only accept patterns that **always succeed**.
- A pattern that may fail has to go somewhere that can handle failure, such as a `match`.
