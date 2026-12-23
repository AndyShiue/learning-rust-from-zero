# Generic Functions

## Goal of This Episode

Write one function that works for many types.

## Main Text

Suppose we want a function that picks one of two values:

```rust,noplayground
fn choose_i32(first: bool, a: i32, b: i32) -> i32 {
    if first { a } else { b }
}
#
# fn main() {}
```

What if we need one for `f64` too, and one for `String`? Do we have to make a copy for each type, changing only the name and the types? The body doesn't use the fact that "it's an integer" at all.

With a **type parameter**, we only need to write it once:

```rust,editable
fn choose<T>(first: bool, a: T, b: T) -> T {
    if first { a } else { b }
}

fn main() {
    let n = choose(true, 10, 20);
    let s = choose(false, String::from("tea"), String::from("coffee"));
    println!("{} {}", n, s); // 10 coffee
}
```

The `<T>` after the function name says, "There's a type here. We don't know what it is yet, so let's call it `T` for now." After that, `T` can be used just like an ordinary type.

When the function is called, Rust infers `T` from the values passed in: `i32` the first time, and `String` the second time. Writing code this way is called **generics**.

With an ordinary parameter, "the value is left blank and filled in when calling". With a type parameter, "the **type** is left blank and filled in when calling".

### The Same `T` Is the Same Type

`a: T, b: T` requires both types to be the same, so `choose(true, 10, String::from("tea"))` doesn't compile. If you need different types, use two parameters:

```rust,editable
fn swap<A, B>(pair: (A, B)) -> (B, A) {
    let (a, b) = pair;
    (b, a)
}

fn main() {
    println!("{:?}", swap((1, "one"))); // ("one", 1)
}
```

By convention, type parameters start with a capital letter. `T`, short for Type, is the most common.

### Does This Make It Slower?

No. At compile time, Rust generates a dedicated function for each type that is actually used, just as if you had made all the copies yourself. It saves the writer effort, and there's no extra cost at run time.

## Recap

- `fn name<T>(...)` defines a generic function, and `T` is a type parameter.
- When you call it, Rust can usually infer what `T` is by itself.
- The same `T` always stands for the same type; use several parameters if they should differ.
- Dedicated code is generated for each type at compile time, so there's no cost at run time.
