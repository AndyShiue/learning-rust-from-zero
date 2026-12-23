# `Option<T>`

## Goal of This Episode

Use the standard library's `Option` to say "there may be nothing here".

## Main Text

Remember the `Maybe<T>` we wrote ourselves? The standard library has one exactly like it:

```rust,ignore
enum Option<T> {
    Some(T), // There's something
    None,    // There's nothing
}
```

It's used so often that you can write `Option`, `Some`, and `None` without their full names:

```rust,editable
fn price_of(item: &str) -> Option<i32> {
    match item {
        "tea" => Some(30),
        "coffee" => Some(60),
        _ => None,
    }
}

fn main() {
    for item in ["tea", "juice"] {
        match price_of(item) {
            Some(price) => println!("{}: {} dollars", item, price),
            None => println!("{}: not for sale", item),
        }
    }
}
```

### What Problem Does It Solve?

Many languages use a special value called **null** to mean "nothing here", and **any variable** could be null. If the programmer forgets to check just once, the program crashes at run time. The person who invented null later called it their "billion-dollar mistake".

Rust has no null. An `i32` **definitely** has a number in it; if there might be none, the type is written as `Option<i32>`. The two are different types, so they can't be mixed:

```rust,compile_fail
fn main() {
    let price: Option<i32> = Some(30);
    let total = price + 10; // Error: an Option<i32> isn't an i32
    println!("{}", total);
}
```

To use the number inside, you must first face the question "What if there isn't one?" If you forget to deal with it, the program doesn't crash at run time; it simply doesn't compile.

Readers benefit too. When you see `-> i32`, you know there's always a result, and when you see `-> Option<i32>`, you know there might not be.

### Does It Take Up More Space?

A reference always points to something, so it can never be "location 0". Rust uses that impossible value to represent `None`, so an `Option<&T>` is the same size as a `&T`, at no cost whatsoever. This trick is called **niche optimization**. It's here in case you're curious.

## Recap

- `Option<T>` is either `Some(T)` or `None`, and means that there may be no value.
- Rust has no null; if a type isn't an `Option`, there's always a value.
- To use the value inside, you must first deal with the `None` case.
