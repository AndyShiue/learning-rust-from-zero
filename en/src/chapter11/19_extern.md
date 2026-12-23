# `extern` Blocks

## Goal of This Episode

Learn how Rust works together with programs in C.

## Main Text

There's an enormous number of programs in the world written in C. Rust can call them directly, and calls across languages like this are known as **FFI** (foreign function interface).

### Calling C Functions

```rust,editable
unsafe extern "C" {
    fn fabs(x: f64) -> f64; // Absolute value from the C standard library
}

fn main() {
    // SAFETY: fabs is fine with any f64
    let y = unsafe { fabs(-3.5) };
    println!("{}", y);
}
```

Inside `extern "C"`, you list the signatures of C functions. They have no body, because the body is somewhere else. `"C"` means that arguments and return values are passed in C's way, which is called an **ABI**.

Why are there two `unsafe`s?

- The outer `unsafe extern`: the compiler can't confirm that the signature you wrote matches the C side, so you guarantee it.
- The `unsafe` at the call: C functions don't have Rust's checks, so you guarantee that it's used correctly.

If a function is fine no matter how it's called, you can mark it `safe`, and then you no longer need to write `unsafe`:

```rust,editable
unsafe extern "C" {
    safe fn fabs(x: f64) -> f64;
}

fn main() {
    println!("{}", fabs(-3.5));
}
```

Besides functions, this block can also declare global variables on the C side, written as `static NAME: Type;`.

### Letting C Call Rust

```rust,editable
#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    println!("{}", add(1, 2)); // Rust itself can use it too
}
```

When Rust compiles, it changes function names into something very complicated to avoid duplicates. `no_mangle` tells it to keep the original name, so that C can find it. Because the name may clash with someone else's, you have to write `#[unsafe(...)]`.

### How Is It Used in Practice?

Any `struct` you pass must have `#[repr(C)]`, and strings and `Vec`s have to be converted first, because C doesn't know them. There are tools to help with this work: `bindgen` generates Rust declarations from C header files, and `cbindgen` does the reverse.

Many well-known C libraries have also been wrapped into easy-to-use `crate`s already, so you can simply use those.

## Recap

- `unsafe extern "C" { ... }` declares functions provided by another language.
- Calling them requires `unsafe`, unless they're marked `safe`.
- `#[unsafe(no_mangle)] pub extern "C" fn` lets C call a Rust function.
