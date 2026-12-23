# `use`

## Goal of This Episode

Learn the various ways to write `use`.

## Main Text

### Where Does a Path Start?

- `crate::`: starts at the top level of your own `crate`.
- `super::`: starts from the module one level up.
- `self::`: starts from the current module, and can usually be left out.
- `some_name::`: looks in the current module, or is someone else's `crate`, such as `rand::` or `std::`.

```rust,editable
mod price {
    pub fn base() -> i32 {
        100
    }

    pub mod sale {
        pub fn half() -> i32 {
            super::base() / 2 // The base one level up
        }

        pub fn same() -> i32 {
            crate::price::base() // Walks down from the top
        }
    }
}

fn main() {
    println!("{} {}", price::sale::half(), price::sale::same());
}
```

If one of your own modules happens to have the same name as someone else's `crate`, you can put `::` in front, as in `::rand::random_range`, to say you want the outside one.

### Bringing In Several at Once

```rust,editable
use std::fmt::{self, Debug, Display};

fn show<T: Debug + Display>(x: T) {
    println!("{:?} / {}", x, x);
}

struct Tag;

impl fmt::Display for Tag {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "a tag")
    }
}

fn main() {
    show("Hello");
    println!("{}", Tag);
}
```

The `self` in the braces stands for `std::fmt` itself.

### Giving It Another Name: `as`

When two things have the same name, you can't bring both in under their original names, but you can create an alias:

```rust,editable
use std::fmt::Result as FmtResult;

struct Tag;

impl std::fmt::Display for Tag {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> FmtResult {
        write!(f, "a tag")
    }
}

fn main() {
    let r: Result<i32, String> = Ok(1); // The original Result isn't affected
    println!("{} {:?}", Tag, r);
}
```

Another way is to bring in only the level above and write `fmt::Result`, which also makes it easier for the reader to see which one it is.

### Bringing In Everything: `*`

`use shop::*;` brings in everything public in `shop`. It's convenient, but the reader can't tell where a given name comes from, so it's normally used sparingly. The exceptions are the tests in the next episode, and the `prelude` modules that some `crate`s specially prepare.

### Bringing In an `enum`'s Variants

```rust,editable
enum Direction {
    Left,
    Right,
}

use Direction::{Left, Right};

fn main() {
    for d in [Left, Right] {
        match d {
            Left => println!("Left"),
            Right => println!("Right"),
        }
    }
}
```

This is exactly what the prelude does, which is why `Some`, `None`, `Ok`, and `Err` can be used directly.

### `use` Has a Scope Too

You can write `use` inside a function, and it's only in effect there.

## Recap

- `crate::` starts from the top level, and `super::` starts from one level up.
- `use a::{b, c}` brings in several at once, and `{self, ...}` includes the module itself.
- `as` creates an alias, to avoid name conflicts.
- `*` brings in everything public, and is normally used sparingly.
