# Proc Macros

## Goal of This Episode

Learn what's behind `#[derive(...)]`.

## Main Text

`macro_rules!` can only match what something looks like and then replace it. But `#[derive(Debug)]` needs to know which fields a `struct` has and handle them one by one. That calls for a more powerful tool: the **procedural macro**, or proc macro for short.

It's an ordinary Rust function that takes in a piece of code and returns another piece of code:

```ignore
code ---> the function you wrote ---> new code
```

During compilation, the compiler really does run this function.

This episode only introduces the concept. Actually writing one requires a separate project and tools, so look for a dedicated tutorial when you need it.

### Three Forms

**1. derive**: **adds** a piece of code next to the original, usually an `impl`.

```rust,ignore
#[proc_macro_derive(Hello)]
pub fn derive_hello(input: TokenStream) -> TokenStream {
    // input is the definition of the struct; return the code of impl Hello for ...
}

// Usage
#[derive(Hello)]
struct Point { x: i32 }
```

**2. Attribute**: **replaces** the marked thing with something else.

```rust,ignore
#[proc_macro_attribute]
pub fn log(attr: TokenStream, item: TokenStream) -> TokenStream {
    // item is the marked function; return the modified function
}

// Usage
#[log]
fn work() {}
```

`#[tokio::main]`, which you'll see in the next chapter, is this kind.

**3. Called like a function** (function-like): used in the same way as `macro_rules!`, but more powerful.

```rust,ignore
#[proc_macro]
pub fn my_macro(input: TokenStream) -> TokenStream {
    input // Does nothing, and puts it back as it was
}

// Usage
my_macro!(println!("The macro outputs this line of code as it is"));
```

A `TokenStream` is code cut up into small pieces, such as `struct`, `Point`, `{`, `x`, `:`, `i32`, and `}`.

### How Is One Actually Written?

- It has to be in a dedicated `crate`, with `proc-macro = true` under `[lib]` in `Cargo.toml`.
- Handling all those small pieces directly is tiring, so everyone uses `syn` to parse them into structured data, and then `quote` to generate code.

### What Good Is Knowing This?

- When you see an unfamiliar `#[derive(Something)]`, you know that it's generating an `impl` for you, and you can look it up in the documentation of that `crate`.
- If you want to know what a macro really turns into, you can install `cargo-expand`, which prints the expanded code.
- Projects that use many proc macros compile more slowly, because the macros have to be compiled and run first.

## Recap

- A proc macro is a function that runs at compile time, taking code in and returning code.
- derive adds, an attribute replaces, and the third kind is called like a function.
- It has to be in a dedicated `crate`, and is usually written with `syn` and `quote`.
