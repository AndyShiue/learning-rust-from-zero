# An Overview of Attributes

## Goal of This Episode

Sort out the `#[...]` notation, and meet some common ones.

## Main Text

`#[derive(Debug)]`, `#[test]`, and `#[repr(u8)]` are all called **attributes**. They're markers for the compiler or other tools to read.

### Two Positions

```rust,editable
#![allow(unused_variables)] // With an exclamation mark: applies to "what contains it", here the whole file

#[derive(Debug)] // Without one: applies to "the next thing"
struct Point {
    x: i32,
}

fn main() {
    let a = 5;
    println!("{:?}", Point { x: 1 });
}
```

Those with a `!` usually go at the very beginning of a file.

### Controlling Warnings

| Syntax | Meaning |
|---|---|
| `#[allow(name)]` | Don't warn about this |
| `#[warn(name)]` | Warn about this |
| `#[deny(name)]` | Treat it as an error and don't let it compile |
| `#[expect(name)]` | There should be a warning here, so don't show it; if there isn't one, tell me |

The compiler's warnings include the name. For example, `dead_code` means "written but never used", and `unused_variables` means "a variable isn't used".

### Conditional Compilation: `#[cfg(...)]`

The code is only compiled if the condition is met; otherwise, it's treated as if it **didn't exist**:

```rust,editable
#[cfg(windows)]
fn clear_command() -> &'static str {
    "cls"
}

#[cfg(not(windows))]
fn clear_command() -> &'static str {
    "clear"
}

fn main() {
    println!("The command to clear the screen is {}", clear_command());
}
```

The two functions have the same name, but only one of them exists at a time. `#[cfg(test)]` is the same thing: only compiled when testing.

### `#[must_use]`

This reminds others not to ignore the return value:

```rust,editable
#[must_use]
fn add_tax(price: i32) -> i32 {
    price * 105 / 100
}

fn main() {
    add_tax(100); // There's a warning when compiling: the result isn't used
    println!("{}", add_tax(100));
}
```

`Result` has this marker, which is why you see a warning when you forget to handle an error. If you really don't need the value, write `let _ = ...;` to show that you did it on purpose.

### Others You'll See

| Syntax | Meaning |
|---|---|
| `#[inline]` | Suggests that the compiler put the function's body directly where it's called, saving the time to jump there |
| `#[deprecated(note = "...")]` | No longer recommended; people who use it will see a warning |
| `#[non_exhaustive]` | More variants or fields may be added later, and other `crate`s must be prepared for that |
| `#[repr(C)]` | Lays out the fields according to the rules of the C language, for communicating with C |

Normally, Rust freely rearranges the order of fields in memory to save space, while `#[repr(C)]` fixes the order.

Also, `/// explanation` is really shorthand for `#[doc = "explanation"]`, so doc comments are a kind of attribute too. `//! explanation` is `#![doc = "explanation"]`, which matches the two positions, with and without an exclamation mark.

## Recap

- `#[...]` marks the next thing, and `#![...]` marks the whole that contains it.
- `allow`, `warn`, and `deny` control warnings.
- With `#[cfg(condition)]`, if the condition isn't met, it's as if the code didn't exist.
- `#[must_use]` reminds people not to ignore the return value.
