# The `impl Trait` Syntax

## Goal of This Episode

Say "some type with this ability" in a shorter way.

## Main Text

### As a Parameter

```rust,editable
use std::fmt::Display;

fn show(x: impl Display) {
    println!("[{}]", x);
}

fn main() {
    show(42);
    show("Hello");
}
```

`x: impl Display` means "some type that has `Display`". It's almost the same as `fn show<T: Display>(x: T)`, except that the type isn't given a name.

Because there's no name, two `impl Display`s have nothing to do with each other:

- `fn f(a: impl Display, b: impl Display)`: the two may be **different** types.
- `fn f<T: Display>(a: T, b: T)`: the two must be **the same** type.

When you need to say "these two are the same", you still have to give the type a name.

### As a Return Value

Here the meaning is a bit different:

```rust,editable
use std::fmt::Display;

fn today() -> impl Display {
    format!("{}/{}", 12, 25)
}

fn main() {
    println!("Today is {}", today());
}
```

"I'll give you something that can be printed, but I won't tell you what it really is." The caller can only use the abilities of `Display`, and can't treat it as a `String`.

This is useful in two ways:

- **It leaves room for changes**: if you later return a different type, callers aren't affected.
- **The name is too long, or can't be written at all**: we'll run into this with closures and iterators in Chapter 6.

Who decides the type is different too. For a parameter, it's **the caller** who decides. For a return value, it's **the function**, and it can only be a single type. It can't return an `i32` at some times and a `String` at others.

## Recap

- `impl SomeTrait` in a parameter is shorthand for generics, and each one is a separate type.
- `impl SomeTrait` in a return value hides the real type and only promises an ability.
- The type actually returned can only be one type.
