# `let else`

## Goal of This Episode

Leave if it doesn't match, and carry on if it does.

## Main Text

A variable taken out by `if let` can only be used inside the braces. If a long stretch of code after it needs that variable, all of it has to be squeezed into the braces.

`let ... else` does it the other way around: **turn away the failures first**, and keep the variable on the outside when it succeeds:

```rust,editable
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command) {
    let Command::Walk(steps) = command else {
        println!("Not a walk command, skipping");
        return;
    };

    println!("Getting ready to walk {} steps", steps);
    println!("This needs {} units of battery", steps * 2);
}

fn main() {
    run(Command::Stop);
    run(Command::Walk(10));
}
```

If it matches, `steps` can be used all the way to the end of the function. If it doesn't, the braces after `else` run.

The `else` **must leave**, for example with `return`, `break`, or `continue`. Since nothing matched, `steps` doesn't exist, so the program can't be allowed to carry on. Notice the semicolon after the final brace.

This is the guard clause from Chapter 2, Episode 9, except that what gets turned away now is "the pattern didn't match".

### Which One Should You Use?

| What you want to do | How to write it |
|---|---|
| Handle every case | `match` |
| Handle only one case | `if let` |
| Keep repeating while it matches | `while let` |
| Leave if it doesn't match, and use the extracted values from there on | `let else` |

They all use the same set of patterns.

## Recap

- `let pattern = value else { leave };` runs the `else` if the value doesn't match, and the `else` must leave.
- The extracted variables can be used everywhere after it, without an extra layer of braces.

Congratulations on finishing Chapter 3! 🎉 You can now design types of your own and do different things depending on the shape of the data. But this chapter left us with a riddle: why does `self` "use up" a value? The next chapter reveals Rust's most distinctive concept, ownership.
