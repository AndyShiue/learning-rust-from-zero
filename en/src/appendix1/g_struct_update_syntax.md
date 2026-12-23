# `struct` Update Syntax

## Goal of This Episode

Create a new value from an existing one, with only a few fields different.

## Main Text

> Supplements Chapter 3.

Chapter 5, Episode 22 used `..Settings::default()`. In fact, any value of the same type can go after the dots:

```rust,editable
#[derive(Debug)]
struct Window {
    width: u32,
    height: u32,
    title: String,
    visible: bool,
}

fn main() {
    let a = Window {
        width: 800,
        height: 600,
        title: String::from("Main Window"),
        visible: true,
    };

    let b = Window {
        title: String::from("Settings"),
        ..a
    };

    println!("{:?}", b);
    println!("{}", a.width);
    println!("{}", a.title);
}
```

`..a` means "take all the fields that aren't written from `a`". It must come last, and there can't be a comma after it.

### Moved or Copied?

It works **one field at a time**, by the same rules as an ordinary `=`:

- Fields that have `Copy` are copied.
- Other fields are **moved**.

The example above only takes `width`, `height`, and `visible` from `a`. They all have `Copy`, so `a` isn't affected at all.

What if we take `title` instead?

```rust,compile_fail
struct Window {
    width: u32,
    title: String,
}

fn main() {
    let a = Window { width: 800, title: String::from("Main Window") };
    let b = Window { width: 1024, ..a }; // a.title is taken away

    println!("{} {}", b.width, b.title);
    println!("{}", a.width); // This one is still fine
    println!("{}", a.title); // Error: it has been moved
}
```

Only `title` can't be used anymore; `a.width` is still there. If you want to keep `a` complete, write `..a.clone()` (which requires `Clone`).

## Recap

- `Window { title: ..., ..a }`: the other fields come from `a`.
- `..a` goes last, without a comma.
- Fields with `Copy` are copied, and the others are moved.
