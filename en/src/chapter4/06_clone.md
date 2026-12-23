# `Clone`

## Goal of This Episode

Explicitly make a copy when you really need two.

## Main Text

```rust,editable
fn main() {
    let a = String::from("shopping list");
    let b = a.clone();
    println!("{}", a);
    println!("{}", b);
}
```

This time, both can be used. `.clone()` doesn't cut an extra key. It **rents a new safe, copies the contents into it**, and gives you a new keychain:

```ignore
a ---> "shopping list" on the heap
b ---> another "shopping list" on the heap
```

Each has its own safe and returns its own, so they don't affect each other. If you change `b`, `a` doesn't change with it.

### Making Your Own Types `clone`-able

`.clone()` comes from the `trait` called `Clone`, and you can add it with `derive`:

```rust,editable
#[derive(Debug, Clone)]
struct Robot {
    name: String,
    battery: i32,
}

fn main() {
    let first = Robot { name: String::from("Tin"), battery: 100 };
    let mut second = first.clone();
    second.name.push_str(" Two");

    println!("{:?}", first);
    println!("{:?}", second);
}
```

The generated code **calls `.clone()` on each field** and puts the results together into a new value. So the type of every field must have `Clone` too.

Tuples and arrays work the same way: if every value inside can be cloned, so can the whole thing. The same goes for `Debug` and `PartialEq` from the last episode.

### Why Do We Have to Write It Out?

Some languages copy all the data automatically at `b = a`. If that data is a novel with a million words, one tiny equals sign takes a long time, and you can't tell by looking. Rust leaves `.clone()` for you to write, so when you see it while reading a program, you know that this spot may not be cheap.

When you're starting out, you'll often add `.clone()` all over the place to get a program to compile. There's nothing wrong with that. The program will be correct; it may just do some unnecessary work. A lot of the time, you only want to let someone **take a look** at the data, and we'll learn a better way to do that soon.

### What `clone` Really Means

To be more precise, `clone` means: **get a new keychain that works just as well as the original, and make sure that doing so causes no trouble**. Renting a new safe is the most common way, but not the only one. In Chapter 5, we'll meet types that keep things safe by other means.

## Recap

- `.clone()` produces an independent new value, and the original variable can still be used.
- Cloning a `String` copies its contents on the heap.
- `#[derive(Clone)]` calls `.clone()` on each field.
- Copying can take a long time, so Rust wants you to write it out explicitly.
