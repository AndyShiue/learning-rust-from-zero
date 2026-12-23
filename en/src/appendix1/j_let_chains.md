# `let` Chains

## Goal of This Episode

Mix `let` and ordinary conditions in one `if`.

## Main Text

> Supplements Chapter 3.

```rust,editable
fn main() {
    let input = Some("42");

    if let Some(text) = input {
        if let Ok(n) = text.parse::<i32>() {
            if n > 10 {
                println!("{} is big enough", n);
            }
        }
    }
}
```

Three conditions, three levels of indentation. With `&&`, we can join them into one:

```rust,editable
fn main() {
    let input = Some("42");

    if let Some(text) = input
        && let Ok(n) = text.parse::<i32>()
        && n > 10
    {
        println!("{} is big enough", n);
    }
}
```

They're checked from left to right, and **a variable taken out earlier can be used later**: the second line uses `text`, and the third uses `n`. If one of them fails, it stops there, just like the short-circuiting of `&&`.

It works with `while let` too:

```rust,editable
fn main() {
    let mut stack = vec![1, 2, 30, 4, 5];
    while let Some(n) = stack.pop()
        && n < 10
    {
        println!("{}", n); // 5 and 4; it stops at 30
    }
}
```

You can only use `&&`, not `||`. With an "or", there would be no way to be sure whether you actually got the variables.

This feature only exists in edition 2024, so in older programs you'll see nested `if let`s.

## Recap

- `if let ... && let ... && condition` can flatten several levels of `if`.
- Variables taken out earlier can be used in later conditions and inside the braces.
- They can only be joined with `&&`.
