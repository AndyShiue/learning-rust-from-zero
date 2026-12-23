# Supertraits

## Goal of This Episode

Build one ability on top of another.

## Main Text

We'd like an ability to be "printed inside a frame". To put a frame around something, we first have to be able to print it:

```rust,editable
use std::fmt::{self, Display};

trait Framed: Display {
    fn print_framed(&self) {
        println!("┌────────────");
        println!("│ {}", self);
        println!("└────────────");
    }
}

struct Notice(String);

impl Display for Notice {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "Notice: {}", self.0)
    }
}

impl Framed for Notice {}

fn main() {
    Notice(String::from("No school today")).print_framed();
}
```

(`use std::fmt::{self, Display};` brings in both `fmt` itself and the `Display` inside it.)

`trait Framed: Display` means that **to have `Framed`, you must have `Display` first**. `Display` is called a **supertrait** of `Framed`, and the other way around, `Framed` is a **subtrait** of `Display`.

It's exactly because of this guarantee that the default implementation of `print_framed` can print `self` directly with `{}`.

Note that a supertrait is a "requirement", not a "free gift". Implementing `Framed` doesn't automatically give you `Display`. You have to implement that separately, and if you leave it out, the program won't compile.

All of `Framed`'s methods have default implementations, so the braces in `impl Framed for Notice {}` are empty.

### One You've Already Seen

In the standard library, `Copy` is defined roughly like this:

```rust,ignore
trait Copy: Clone {}
```

To be copied automatically, a type must first be able to be cloned by hand. That's why Chapter 4, Episode 7 always wrote the two together: `#[derive(Clone, Copy)]`. With `Copy` alone, the `Clone` requirement isn't met, and the program doesn't compile.

This also makes generic functions a bit more convenient: if the bound is `T: Copy`, you can always use `clone` as well.

## Recap

- `trait A: B` means that before implementing `A`, you must implement `B`; `B` is a supertrait of `A`.
- The default implementations in `A` can use the abilities of `B`.
- A supertrait is a requirement; it isn't implemented automatically.
- `Copy: Clone` is one example.
