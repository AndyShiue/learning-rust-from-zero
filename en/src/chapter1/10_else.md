# `else`

## Goal of This Episode

Do something else when the condition isn't true.

## Main Text

`if` only says what to do when the condition is true. Add `else`, and you can say "otherwise, do this":

```rust,editable
fn main() {
    let temperature = 25;

    if temperature > 30 {
        println!("Turn on the AC");
    } else {
        println!("Leave it as it is");
    }
}
```

25 is not greater than 30, so the first pair of braces is skipped, the braces after `else` run, and "Leave it as it is" is printed.

`if` and `else` are an **either-or**: one side always runs, never both, and never neither. You can read it aloud as "**if** ... then ..., **otherwise** ...".

## Recap

- `else` comes after the braces of an `if` and handles the case where the condition isn't true.
- `if ... else ...` always runs one side, and only one.
