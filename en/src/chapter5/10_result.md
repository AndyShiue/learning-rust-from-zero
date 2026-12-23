# `Result<T, E>`

## Goal of This Episode

Say "this may fail, and here's why".

## Main Text

`Option` only says "there's nothing", without saying why. When turning a string into a number fails, is it because there are letters in it, or because the number is too big? That's when you need `Result`:

```rust,ignore
enum Result<T, E> {
    Ok(T),  // Success, with the result
    Err(E), // Failure, with a description of the error
}
```

`T` is the type for success, and `E` is the type of the error. Like `Option`, it can be used directly:

```rust,editable
fn divide(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("can't divide by 0"));
    }
    Ok(a / b)
}

fn main() {
    for b in [2, 0] {
        match divide(10, b) {
            Ok(answer) => println!("The answer is {}", answer),
            Err(message) => println!("Failed: {}", message),
        }
    }
}
```

Just from the signature `-> Result<i32, String>`, you know that this function may fail, and that it will explain why with a string.

### The Mystery from Chapter 1, Solved

```rust,editable
fn main() {
    println!("{:?}", "42".parse::<i32>());
    println!("{:?}", "abc".parse::<i32>());
    println!("{:?}", "99999999999".parse::<i32>());
}
```

What `parse` returns is a `Result`. Success is `Ok(number)` and failure is `Err(reason)`. That's why it needs `.expect("Not a number")` after it.

`Result` has most of the methods that `Option` has: `expect`, `unwrap`, `unwrap_or`, and the corresponding `is_ok()` and `is_err()`.

### You Can't Pretend Not to Notice

If you call a function that returns a `Result` and ignore what comes back, the compiler gives you a warning. You may choose not to handle an error, but it can't be because you forgot.

### `Option`, `Result`, or Panic?

- Having nothing is perfectly normal (there's no such product) → `Option`.
- It may fail, and the caller will want to know why (reading a file, parsing a string) → `Result`.
- The program itself is wrong, and there's no point in carrying on → panic.

## Recap

- `Result<T, E>` is either `Ok(T)` or `Err(E)`, and it carries the reason when something fails.
- `parse` returns a `Result`; `expect` takes the value out of an `Ok`, and panics when it meets an `Err`.
- Use `Result` for failures you expect, and panic only when the program itself is wrong.
