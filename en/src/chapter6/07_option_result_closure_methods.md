# Closure Methods on `Option` / `Result`

## Goal of This Episode

Use closures to handle values that "may not be there".

## Main Text

With closures, many `match`es can be replaced by a single method.

### `map`: If There Is One, Process It

```rust,editable
fn main() {
    let price: Option<i32> = Some(100);
    let nothing: Option<i32> = None;

    println!("{:?}", price.map(|p| p * 2));   // Some(200)
    println!("{:?}", nothing.map(|p| p * 2)); // None
}
```

`map` only touches the value inside, and does nothing if there isn't one. `Result` has it too: it only processes `Ok`, and leaves `Err` untouched.

### `and_then`: If There Is One, Try the Next Thing That May Fail

If the processing step itself returns an `Option`, using `map` would give you an `Option<Option<T>>`. `and_then` doesn't add that extra layer:

```rust,editable
fn find_user(id: i32) -> Option<String> {
    if id == 1 { Some(String::from("Ming")) } else { None }
}

fn find_phone(name: String) -> Option<String> {
    if name == "Ming" { Some(String::from("555-0123")) } else { None }
}

fn main() {
    println!("{:?}", find_user(1).and_then(|name| find_phone(name)));
    println!("{:?}", find_user(2).and_then(find_phone)); // Passing a function directly works too
}
```

If any step gives `None`, none of the later steps are done. It's the same as `map` followed by `flatten` from Chapter 5, Episode 9, which presses one layer flat.

`Result` also has `and_then`. It's used the same way, and stops at the first `Err`.

### `unwrap_or_else`: If There Isn't One, Work One Out Now

The default value in `unwrap_or(value)` is prepared in advance, whether or not it's needed. If preparing it takes a lot of time, use a closure instead, which **only runs when it's really needed**:

```rust,editable
fn main() {
    let name: Option<String> = None;
    let name = name.unwrap_or_else(|| {
        println!("Coming up with a default name...");
        String::from("Guest")
    });
    println!("{}", name);
}
```

Many methods are named in pairs like this, where the one ending in `_else` is the version that takes a closure. `Result` has `unwrap_or_else` too, and there the closure receives the error: `result.unwrap_or_else(|e| ...)`.

### `filter`: If It Doesn't Qualify, Treat It as Nothing

```rust,editable
fn main() {
    println!("{:?}", Some(5).filter(|n| *n > 0));  // Some(5)
    println!("{:?}", Some(-5).filter(|n| *n > 0)); // None
}
```

### Only for `Result`: `map_err`

`map` processes `Ok`, and `map_err` processes `Err`. It's often used to change an error into the type you want before passing it out with `?`:

```rust,editable
fn parse_age(text: &str) -> Result<i32, String> {
    let age = text
        .parse::<i32>()
        .map_err(|_| format!("\"{}\" is not a number", text))?;
    Ok(age)
}

fn main() {
    println!("{:?}", parse_age("20"));
    println!("{:?}", parse_age("twenty"));
}
```

Compare this with `parse_number` in Chapter 5, Episode 11. That whole `match` is now just one line.

### Converting between `Option` and `Result`

- `option.ok_or(error)`: turns `None` into `Err(error)`.
- `result.ok()`: turns `Err` into `None`, throwing away the reason.

### `match` or a Method?

When the steps are simple and run straight down, methods read smoothly. When there's quite a bit to do in both cases, or the closures get long, `match` is easier to read.

## Recap

- `map` processes the value inside, and `and_then` connects another step that may fail.
- `unwrap_or_else` works out the default only when needed, and `filter` removes a value that doesn't meet a condition.
- `map_err` processes the error, and is often used with `?`.
- `ok_or` and `ok` convert between `Option` and `Result`.
