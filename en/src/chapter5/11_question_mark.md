# The `?` Operator

## Goal of This Episode

Pass errors outward without writing piles of `match`es.

## Main Text

Suppose a function has several steps, each of which may fail, and there's no point in going on once one has failed:

```rust,editable
fn parse_number(text: &str) -> Result<i32, String> {
    match text.parse::<i32>() {
        Ok(n) => Ok(n),
        Err(_) => Err(format!("\"{}\" is not a number", text)),
    }
}

fn add(a: &str, b: &str) -> Result<i32, String> {
    let a = match parse_number(a) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    let b = match parse_number(b) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    Ok(a + b)
}

fn main() {
    println!("{:?}", add("1", "2"));
    println!("{:?}", add("1", "two"));
}
```

The only thing `add` really wants to say is its last line. Everything else keeps repeating "take it out if it worked; if it failed, hand it to whoever called me".

`?` is shorthand for exactly that:

```rust,editable
# fn parse_number(text: &str) -> Result<i32, String> {
#     match text.parse::<i32>() {
#         Ok(n) => Ok(n),
#         Err(_) => Err(format!("\"{}\" is not a number", text)),
#     }
# }
#
fn add(a: &str, b: &str) -> Result<i32, String> {
    let a = parse_number(a)?;
    let b = parse_number(b)?;
    Ok(a + b)
}

fn main() {
    println!("{:?}", add("1", "2"));
    println!("{:?}", add("1", "two"));
}
```

`parse_number(a)?` means:

- If it's `Ok(value)`, then the whole thing, `?` included, is that value, and we carry on.
- If it's `Err(error)`, **`return Err(error)` immediately**.

When you read a program, each `?` marks a spot where "we may leave early from here". Just follow the path where nothing fails, and you'll quickly understand the main flow.

### It Works with `Option` Too

```rust,editable
fn first_plus_last(nums: &[i32]) -> Option<i32> {
    let first = nums.first()?;
    let last = nums.last()?;
    Some(first + last)
}

fn main() {
    println!("{:?}", first_plus_last(&[1, 2, 3])); // Some(4)
    println!("{:?}", first_plus_last(&[]));        // None
}
```

`first()` and `last()` get the first and the last element, or `None` if the slice is empty. When `?` meets a `None`, it immediately does `return None`.

### Two Conditions

1. **The function itself must return a `Result` or an `Option`**, or there's no way to hand the error over. `main` can also be written as `fn main() -> Result<(), String>`. Then you can use `?` inside it, and if something fails, the program prints the error and ends.
2. **The error types must match.** In the code above, `parse_number` first replaces the error from `parse` with a `String`, so `add` can use `?` directly. Episode 19 shows how to have `?` convert errors automatically.

## Recap

- `value?` takes the value out on success, and returns from the function immediately on failure.
- It works with both `Result` and `Option`.
- The function's return type must be able to hold that error.
