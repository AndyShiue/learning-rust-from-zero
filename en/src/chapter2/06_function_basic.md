# Simple Functions

## Goal of This Episode

Put a piece of code into a function and call it when needed.

## Main Text

```rust,editable
fn print_line() {
    println!("--------------------");
}

fn main() {
    print_line();
    println!("  Welcome to the Rust Shop");
    print_line();
}
```

`fn print_line() { ... }` **defines** a function called `print_line`. Defining it doesn't run the code inside.

Writing `print_line();` in `main` is what **calls** it. The program jumps into the braces of `print_line`, does what's there, then returns to where it left off and carries on. So the two lines are printed above and below the title.

`main` is a function too, with one special feature: it's called automatically when the program starts.

What about `println!`? A name with a `!` after it is a **macro**, not an ordinary function. For now, think of it as "a function that needs an extra `!` when you call it". Chapter 11, Episode 13 explains the difference.

### Functions Can Call Other Functions

```rust,editable
fn main() {
    open_shop();
}

fn open_shop() {
    turn_on_lights();
    println!("We're open!");
}

fn turn_on_lights() {
    println!("Lights on");
}
```

This prints "Lights on" first, then "We're open!".

We also moved `main` to the top here. The order in which functions are defined makes no difference to how they run, because the compiler looks through the whole file first.

### Why Use Functions?

- **No need to repeat yourself**: write the steps once and use them many times.
- **It reads like an outline**: when you see `open_shop` call `turn_on_lights()`, you know what it's doing without looking at the details. A good name is more useful than a comment.

Function names follow the same convention as variables: lowercase with underscores, as in `turn_on_lights`. This style is called **snake_case**, because the underscores hug the ground like a snake. The all-capitals style for constants is called SCREAMING_SNAKE_CASE, a snake that's yelling.

## Recap

- `fn name() { ... }` defines a function, and `name();` calls it.
- A call jumps into the function, runs it, and then returns to where it was.
- The order in which functions are defined doesn't matter.
- Functions save you from repeating yourself and make a program read like an outline.
