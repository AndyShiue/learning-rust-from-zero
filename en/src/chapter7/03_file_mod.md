# File `mod`s

## Goal of This Episode

Move a module into a file of its own.

## Main Text

When a module gets long, it's time to give it its own file. Just replace the braces with a semicolon:

```rust,ignore
// src/main.rs
mod temperature; // The contents are in temperature.rs

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
}
```

```rust,ignore
// src/temperature.rs
pub fn to_fahrenheit(c: f64) -> f64 {
    c * 1.8 + 32.0
}
```

`mod temperature;` tells Rust: "There's a module called `temperature`. Go to the file with the same name for its contents."

Inside `temperature.rs`, you **don't write** `mod temperature { ... }` **again**, because the file itself is the module. If you did, you'd end up with `temperature::temperature`.

### If You Forget to Declare It, the File Doesn't Exist

After creating a file, you must write `mod name;` somewhere, or Rust won't look at it at all. Each file only needs to be declared **once**. Wherever else you want to use it, just use `use` or a path. Beginners often write `mod` once in every file, which is wrong.

### Modules under Modules

```ignore
src/
|-- main.rs         contains mod shop;
|-- shop.rs         contains pub mod drinks; and pub mod food;
+-- shop/
    |-- drinks.rs
    +-- food.rs
```

The modules under `shop` go in the `shop/` folder.

You'll also see another arrangement, where `shop.rs` is replaced by `shop/mod.rs`. The two mean the same thing, but the first is better, because you won't end up with a whole pile of files called `mod.rs` open in your editor.

### `main.rs` and `lib.rs`

There are two kinds of `crate`:

- **Binary `crate`**: a program that can be run, starting from `src/main.rs`.
- **Library `crate`**: a library for others to use, starting from `src/lib.rs`, with no `main`.

A project can have both, which is a very common arrangement: the main functionality is written in `lib.rs`, and `main.rs` only gets things started. In that case, `main.rs` uses the library through the project's name, just as if it were someone else's `crate`:

```rust,ignore
// src/main.rs, in a project called my_project
use my_project::temperature;

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
}
```

When you read an unfamiliar project, start by looking at which modules are declared in `lib.rs` or `main.rs`, just as you'd look at a book's table of contents first.

## Recap

- `mod name;` looks for `name.rs`, and there's no need to write `mod` again inside that file.
- Each file must be declared once, and only once.
- Submodules go in a folder with the same name.
- `main.rs` is where an executable starts, and `lib.rs` is where a library starts.
