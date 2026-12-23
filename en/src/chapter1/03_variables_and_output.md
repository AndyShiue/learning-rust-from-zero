# Variables and Output

## Goal of This Episode

Give a value a name with `let`, then print it with `println!`.

## Main Text

In the last episode, the text was written directly inside `println!`. If we want to use the same value many times, or we'll only know it after a calculation, we need to give it a name first. That name is a **variable**.

### Creating a Variable with `let`

```rust,editable
fn main() {
    let x = 5;
    println!("{}", x);
}
```

`let x = 5;` means: from now on, the name `x` stands for `5`.

The `{}` inside `println!` is a **placeholder**. It means "save this spot for the value that follows". What comes after the comma is `x`, so `5` gets printed.

### Variables Can Hold Text Too

Anything wrapped in double quotes is text:

```rust,editable
fn main() {
    let name = "Rust";
    println!("Hello, {}!", name);
}
```

`{}` is replaced by the value of `name`, so this prints `Hello, Rust!`. Try changing `"Rust"` to your own name and running it again.

Note that `"x"` and `x` are different things. With double quotes, it's the text itself; without them, it's the name of a variable.

### Name First, Value Later

```rust,editable
fn main() {
    let x;
    x = 5;
    println!("{}", x);
}
```

This works too. The condition is that `x` must have been given a value before you use it, and it can only be given one once. If you try to use it before it has a value, the compiler stops you right there.

## Recap

- `let name = value;` creates a variable.
- Anything wrapped in double quotes is text.
- `println!("{}", variable)` replaces `{}` with the variable's value.
- You can declare a variable first and give it a value later, but it must have been given a value exactly once before you use it.
