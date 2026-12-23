# The `{:?}` `Debug` Format

## Goal of This Episode

Print things that `{}` can't.

## Main Text

Printing a whole tuple directly doesn't work:

```rust,compile_fail
fn main() {
    let point = (3, 4);
    println!("{}", point); // Error: a tuple can't be printed with {}
}
```

`{}` prints a value **the way a user should see it**. Everyone agrees on what a number should look like. But should a point be printed as `(3, 4)`, `3,4`, or `x=3 y=4`? Rust won't decide for you, so it doesn't let you print it at all.

When you, the programmer, just want to see what's inside, use `{:?}`:

```rust,editable
fn main() {
    let point = (3, 4);
    println!("{:?}", point); // (3, 4)
}
```

This is called the `Debug` format. "Debugging" means finding out what's wrong with a program, and the `Debug` format shows a value **the way a developer should see it**: it doesn't try to be pretty, only clear.

If you print a string with it, the double quotes are printed too:

```rust,editable
fn main() {
    println!("{}", "hello");   // hello
    println!("{:?}", "hello"); // "hello"
}
```

### When the Data Has Many Layers

`{:#?}` adds line breaks and indentation, which suits data with one layer wrapped inside another:

```rust,editable
fn main() {
    let data = (("Ming", 85), ("Hua", 92));
    println!("{:#?}", data);
}
```

### `dbg!`

If you just want a quick look at a value, use `dbg!`. It prints the file name, the line number, and the expression you wrote, all together:

```rust,editable
fn main() {
    let x = 5;
    dbg!(x + 1);
}
```

The output looks like this: `[src/main.rs:3:5] x + 1 = 6`. As programs get more complicated, a pile of bare numbers doesn't tell you which is which, and that's when `dbg!` comes in handy.

## Recap

- `{}` is the format for users, and not every type has one.
- `{:?}` is the `Debug` format for developers, and it's what you need to print a tuple.
- `{:#?}` adds line breaks and indentation, which suits data with many layers.
- `dbg!(...)` prints the location and the expression along with the value.
