# `use` Basics

## Goal of This Episode

Understand paths made with `::`, and shorten them with `use`.

## Main Text

There are lots of things in the standard library. To make them easy to find, they're sorted into **modules**, much like folders. `std::fmt::Display` is "`Display`, inside `fmt`, inside `std`". `std` is short for the standard library, and `fmt` is short for format.

Writing out the full name every time is tiring, so you can bring it in with `use`:

```rust,editable
use std::fmt::Display;

fn show<T: Display>(x: T) {
    println!("[{}]", x);
}

fn main() {
    show(42);
    show("Hello");
}
```

(`Display` is the ability to be "printed with `{}`". The next episode looks at it closely.)

`use` only lets you write less. It doesn't do anything extra, and it doesn't make the program slower. Without the `use`, writing the full name `T: std::fmt::Display` has exactly the same effect.

### You Can Bring In Any Level

```rust,editable
use std::fmt;

fn show<T: fmt::Display>(x: T) {
    println!("[{}]", x);
}

fn main() {
    show(42);
}
```

This time we only brought in `fmt`, so we write `fmt::Display` when using it. What `use` brings in is the last name in the path.

### Why Doesn't `Vec` Need a `use`?

The full name of `Vec` is actually `std::vec::Vec`, and `String` is `std::string::String`. They're used so often that Rust automatically brings them into every file. This list of things brought in automatically is called the **prelude**, and it also has `Option`, `Some`, `None`, `Result`, `Ok`, `Err`, `Clone`, and so on.

When you read someone else's file, look at the `use` lines at the top first, and you'll have a rough idea of what the file does. Chapter 7 shows how to write modules of your own.

## Recap

- Something like `std::fmt::Display` is a path, and `::` takes you down one level at a time.
- After `use path;`, you only need to write the last name.
- The most commonly used things are in the prelude and are brought in automatically.
