# Doc Comments

## Goal of This Episode

Write explanations for your code, and have the examples tested automatically.

## Main Text

`//` is for the people who change the code. Explanations for the people who **use** it are written with three slashes:

````rust,ignore
/// Calculates the greatest common divisor of two numbers.
///
/// # Examples
///
/// ```
/// let answer = my_math::gcd(12, 18);
/// assert_eq!(answer, 6);
/// ```
pub fn gcd(a: u32, b: u32) -> u32 {
    if b == 0 { a } else { gcd(b, a % b) }
}
````

`///` goes above a function, a type, or some other item, and describes the thing **below** it. You can use Markdown in it: `#` is a heading, and what's between triple backticks is code.

Run this command, and it generates web pages and opens them:

```bash
cargo doc --open
```

They'll look very familiar, because that's how the documentation of the standard library and on docs.rs is made. Only public things appear there, because it's written for users.

### Describing a Whole File

`//!` describes the thing that **contains it**. It usually goes at the very top of `lib.rs`, to introduce the whole `crate`:

```rust,ignore
//! Some math tools.
//!
//! Start by looking at [`gcd`].
```

### Common Sections

- `# Examples`: examples of how to use it.
- `# Panics`: when it panics.
- `# Errors`: when it returns an `Err`.
- `# Safety`: what to watch out for when calling an `unsafe` function. We won't meet these until Chapter 11, Episode 16.

When you read other people's documentation, you can jump straight to these headings to find what you need.

### The Examples Are Run

Besides running tests, `cargo test` also takes the examples out of the documentation and **really compiles and runs them**. This is called a **doctest**. If you change a function but forget to change its example, the test fails. So you can usually copy the examples in Rust documentation with confidence.

An example is run as **someone else's program**, so you must write the full name, as in `my_math::gcd`, or add a `use`. You can leave out `fn main`, and it's filled in automatically. Only the examples in a library (`lib.rs`) are tested.

### What Should You Write?

Don't repeat what the signature already says. "Takes two `u32`s and returns a `u32`" can be seen at a glance. What's worth writing is what can't be seen: what it's for, what happens in special cases, and whether anything is easy to misunderstand.

## Recap

- `///` describes the thing below it, and `//!` describes the thing that contains it.
- `cargo doc --open` generates the documentation pages and opens them.
- `cargo test` compiles and runs the examples in the documentation.
- Common sections include `# Examples`, `# Panics`, and `# Errors`.
