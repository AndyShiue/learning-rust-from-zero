# `parse`

## Goal of This Episode

Turn a string typed by the user into a number.

## Main Text

When the user types `42`, what the program reads is the **string** `"42"`, not the number 42. You can't do arithmetic on strings, so it has to be converted first:

```rust,no_run
fn main() {
    println!("Please enter a number:");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("Failed to read input");

    let num = input.trim().parse::<i32>().expect("Not a number");

    println!("Twice {} is {}", num, num * 2);
}
```

Type `7`, and it prints `Twice 7 is 14`.

### Only One Line Is New

Read `input.trim().parse::<i32>().expect("Not a number")` from left to right:

1. `input.trim()` removes the whitespace and new lines at both ends.
2. `.parse::<i32>()` interprets the string as an `i32`. If you want a floating-point number, change `i32` to `f64`.
3. `.expect("Not a number")` deals with input like `abc`, which can't be interpreted as a number at all: it prints this message and ends the program.

The `::<i32>` after `.parse` looks strange. Its job is to tell `parse` which type you want. As in the last episode, just copy it for now; it'll be explained later.

## Recap

- Input is read in as a string, so convert it with `.parse::<i32>()` before calculating with it.
- The conversion can fail; when it does, `.expect("message")` prints the message and ends the program.
- The full recipe: `input.trim().parse::<i32>().expect("Not a number")`.
