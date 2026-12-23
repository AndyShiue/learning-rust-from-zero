# The Never Type `!`

## Goal of This Episode

Get to know the type that means "there will never be a value".

## Main Text

Some functions, once called, never come back:

```rust,should_panic
fn give_up(reason: &str) -> ! {
    eprintln!("Can't continue: {}", reason);
    panic!("{}", reason);
}

fn main() {
    give_up("the configuration file is gone");
}
```

The return type `!` is read as **never**, meaning "never returns". `std::process::exit` is such a function, and so is a `loop` without a `break`.

### Why Can an Arm of a `match` Be `panic!`?

```rust,editable
fn main() {
    for text in ["10", "abc", "30"] {
        let n: i32 = match text.parse() {
            Ok(n) => n,
            Err(_) => continue, // Why doesn't this need to be an i32?
        };
        println!("{}", n);
    }
}
```

All the arms of a `match` must have the same type, but `continue` doesn't give an `i32`.

It works because the type of `continue` is `!`. Since it **never produces a value**, there's no way `n` could end up with something strange, so `!` can be treated as any type. It's the same for `return`, `break`, `panic!()`, and `todo!()`. We've been using this rule all along, and now you know its name.

### Errors That Can't Happen

`!` can also go inside other types:

```rust,editable
fn always_ok() -> Result<i32, !> {
    Ok(42)
}

fn main() {
    let Ok(n) = always_ok();
    println!("{}", n);
}
```

`Result<i32, !>` means "never an `Err`", because there's no value that could be put in it. The compiler knows this too, so `let Ok(n) = ...` doesn't need to handle `Err`.

Some `trait`s require you to return a `Result`, and when your implementation can't possibly fail, you can write it this way. In the standard library, you'll also see `Infallible`, which is used for errors that can't happen as well.

Note that `!` can be treated as any type, but a `Result<i32, !>` doesn't automatically become a `Result<i32, String>`. It really does have a value, just one with `!` written inside. When you need to, take the value out first and then wrap it again.

## Recap

- `!` is a type that never has a value, used for functions that don't return.
- `return`, `break`, `continue`, and `panic!()` all have the type `!`, so they can go wherever any type is needed.
- `Result<T, !>` means that it can't fail.
