# Cargo and crates.io

## Goal of This Episode

Use Cargo to bring in code written by others.

## Main Text

You're already familiar with `cargo new` and `cargo run`. `cargo run` actually does two things: it compiles first, and then runs. If you only want to compile, use `cargo build`. If you only want to check for errors, use `cargo check`, which is faster.

### Debug and Release

What you normally compile is the **debug** version. It compiles quickly and does some extra checks, but the program runs more slowly. When you're ready to give the program to others, add `--release`:

```bash
cargo build --release
```

Compiling takes longer, but the program may be several times faster. If you want to compare how fast programs run, remember to use the release version.

The resulting program is in `target/debug/` or `target/release/`, and its file name is the name of the project. If you copy it to someone using the same operating system, they can usually run it without installing Rust.

### `Cargo.toml`

This is the project's configuration file, in a format called TOML:

```toml
[package]
name = "my_project"
version = "0.1.0"
edition = "2024"

[dependencies]
```

- `[package]`: the project's name, version, and so on.
- `edition`: which edition of Rust's syntax to use. Every few years, Rust brings out a new edition, which lets the syntax be adjusted without breaking old projects. Code from different editions can be used together.
- `[dependencies]`: which things written by others are used.

### Using Other People's `crate`s

Rust calls a unit of code that can be compiled a **`crate`**. The `crate`s that people share are on [crates.io](https://crates.io), and their documentation is on [docs.rs](https://docs.rs).

For example, the standard library has no way to generate random numbers, so you can add `rand`:

```bash
cargo add rand
```

This command adds a line under `[dependencies]` with the latest version, so the numbers you see may be different:

```toml
[dependencies]
rand = "0.10.5"
```

After that, you can use it in your program, and Cargo takes care of downloading and compiling it:

```rust,editable
# extern crate rand;
#
fn main() {
    let n = rand::random_range(1..=6);
    println!("Rolled a {}", n);
}
```

### Version Numbers

`"0.10.5"` doesn't mean "it must be this version", but "newer versions compatible with it are fine too". A version number has three parts. Usually, a change in the first one means that there are incompatible changes, and Cargo won't jump to it automatically. When a version starts with 0, look at the second number instead.

Now and then, you'll see something more precise: `"=1.0.0"` allows only that version, and `">=1.2, <1.5"` is a range. You don't normally need these.

The versions actually used are recorded in `Cargo.lock`, so that you and your colleagues compile the same thing. Cargo manages this file, and you don't need to edit it yourself.

### Features

Some `crate`s have parts that you can choose to turn on:

```toml
serde = { version = "1.0", features = ["derive"] }
```

Parts that aren't turned on aren't compiled, which saves time. To see which features a `crate` has, check its documentation.

### Two Little Helpers

These two tools usually come along when you install Rust:

- `cargo fmt`: tidies up the layout of your code, so that everyone's indentation and line breaks are the same.
- `cargo clippy`: finds places that compile but could be written better, and tells you how to change them.

## Recap

- `cargo build` compiles, `cargo check` only checks, and `--release` produces a version that runs fast.
- `Cargo.toml` is the configuration file, and `[dependencies]` lists the `crate`s used.
- Add a `crate` with `cargo add name`; look for them on crates.io, and read their documentation on docs.rs.
- Features turn on optional parts.
- `cargo fmt` tidies up, and `cargo clippy` gives suggestions.
