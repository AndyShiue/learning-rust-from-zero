# The `cfg!` Macro

## Goal of This Episode

Check compile-time conditions in an `if`.

## Main Text

The `#[cfg]` in the previous episode decides whether a piece of code exists. If you only want to know "yes or no", you can use `cfg!`:

```rust,editable
fn main() {
    let sep = if cfg!(windows) { '\\' } else { '/' };
    println!("The path separator is {}", sep);

    if cfg!(debug_assertions) {
        println!("This is a development build");
    }
}
```

`cfg!(condition)` becomes `true` or `false` at compile time. `debug_assertions` is `true` with an ordinary `cargo run`, and `false` once you add `--release`.

### The Difference

| | `#[cfg(...)]` | `cfg!(...)` |
|---|---|---|
| What it is | An attribute that marks a piece of code | A macro that gives a `bool` |
| Code that doesn't match | Doesn't exist and isn't checked | Still there; **both sides must compile** |

If a function only exists on Windows, calling it inside `if cfg!(windows)` still fails to compile on other systems, because that piece of code is still there. In this situation, you need `#[cfg]`.

### Common Conditions

- `windows`, `unix`, or `target_os = "macos"`.
- `target_arch = "x86_64"`: the kind of processor.
- `debug_assertions`: whether this is a development build.
- `test`: whether we're testing.
- `feature = "name"`: whether a certain feature is turned on.

They can be combined: `all(a, b)` needs both, `any(a, b)` needs either one, and `not(a)` is the opposite.

## Recap

- `cfg!(condition)` gives a `bool` that's decided at compile time.
- Both branches are checked; for something that only exists on a certain system, use `#[cfg]`.
