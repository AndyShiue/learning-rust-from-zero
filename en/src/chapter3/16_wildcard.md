# The `_` Wildcard

## Goal of This Episode

Use `_` to say "anything is fine here, I don't care".

## Main Text

An `i32` has billions of possible values, and `match` insists on handling all of them. We can't very well write them out one by one. `_` catches everything that's left:

```rust,editable
fn main() {
    let score = 95;

    match score {
        100 => println!("Full marks!"),
        0 => println!("Zero..."),
        _ => println!("An ordinary score"),
    }
}
```

`_` is called a **wildcard**. It matches anything, but doesn't take the value out. In the last arm, it means "every other case".

If you'd also like to know what the score was, replace `_` with a variable name, such as `other => println!("{} points", other)`.

### Ignoring One Position

```rust,editable
fn main() {
    let point = (0, 5);

    match point {
        (0, _) => println!("On the y axis"),
        (_, 0) => println!("On the x axis"),
        _ => println!("Somewhere else"),
    }
}
```

`(0, _)` means the first value must be 0 and the second can be anything. It's the same idea as the underscore in Chapter 2, Episode 3.

### Think Twice Before Using It on an `enum`

`_` is convenient, but on an `enum` it costs you the compiler's reminders. If a `match` contains `_ => ...` and you add a variant later, the new one quietly falls into `_` without any error.

If adding a variant **should** bring you back to check this place, write out every variant. Use `_` only when you truly want any new variant to be handled the same way.

## Recap

- `_` matches anything but doesn't take the value out.
- Put it last to mean "every other case".
- It can also ignore a single position.
- If you use `_` on an `enum`, the compiler won't remind you when variants are added later.
