# A Brief Introduction to `trait`s

## Goal of This Episode

Learn the basics of `trait`s, to prepare for `Clone` and `Copy`.

## Main Text

"Can be copied" is an **ability**: some types have it, and some don't. In Rust, abilities are described with `trait`s. So before we talk about how to copy things, we need to get to know them.

### Defining an Ability

A `trait` is like a **spec sheet** that says "a type with this ability must provide these features":

```rust,editable
trait Describe {
    fn describe(self) -> String;
}

struct Robot {
    battery: i32,
}

struct Door {
    is_open: bool,
}

impl Describe for Robot {
    fn describe(self) -> String {
        format!("a robot with {}% battery", self.battery)
    }
}

impl Describe for Door {
    fn describe(self) -> String {
        if self.is_open {
            String::from("an open door")
        } else {
            String::from("a closed door")
        }
    }
}

fn main() {
    println!("{}", Robot { battery: 80 }.describe());
    println!("{}", Door { is_open: false }.describe());
}
```

There are two steps:

1. **`trait Describe { ... }`** defines the spec: there must be a `describe` method that hands back a `String`. Only the signature is written, ending with a semicolon and with no body.
2. **`impl Describe for Robot { ... }`** says how `Robot` does it. If you leave out a method the spec requires, it doesn't compile.

Compare the two kinds of `impl`:

- `impl Robot { ... }`: these are `Robot`'s own methods.
- `impl Describe for Robot { ... }`: `Robot` meets the `Describe` spec, and here's how.

Using them is no different: both are `value.method()`.

### `derive`: Let the Compiler Do It

Some `trait`s are always implemented in the same way, so the compiler can generate the code for you:

```rust,editable
#[derive(Debug, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 3, y: 7 };
    println!("{:?}", p);                       // Point { x: 3, y: 7 }
    println!("{}", p == Point { x: 3, y: 7 }); // true
}
```

Write `#[derive(...)]` above the type and list the abilities you want:

- **`Debug`**: the type can be printed with `{:?}`. We could print tuples and arrays this way in Chapter 2 because the standard library had already prepared it for them.
- **`PartialEq`**: the type can be compared with `==` and `!=`. By default, two values are equal only if every field is equal.

In Chapter 3, Episode 7, we found that types we define can't use `==`. The reason was that they didn't have this ability. Adding `#[derive(PartialEq)]` is all it takes, for both `struct`s and `enum`s.

Rust comes with a large collection of ready-made code that doesn't need to be installed separately, called the **standard library**. `String` and `println!` both come from it. The standard library defines many `trait`s, and we'll meet more of them in Chapter 5. For now, let's look at the two most closely related to ownership.

## Recap

- A `trait` describes an ability and lists the methods it needs.
- `impl SomeTrait for SomeType { ... }` gives a type that ability.
- `#[derive(...)]` has the compiler generate the implementation.
- `Debug` lets a type be printed with `{:?}`, and `PartialEq` lets it be compared with `==`.
