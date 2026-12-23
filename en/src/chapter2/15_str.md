# String Slices: `&str`

## Goal of This Episode

Find out what type the strings we've been using have.

## Main Text

```rust,editable
fn greet(name: &str) {
    println!("Hi, {}!", name);
}

fn main() {
    let name: &str = "Andy";
    greet(name);
    greet("Ming");
}
```

A string written in double quotes has type `&str`, which is called a **string slice**.

It's the same idea as the slices in the last two episodes. A `&[i32]` is a window onto a row of integers, and a `&str` is a window onto a string. The string `"Andy"` is stored in the compiled program file, and the variable `name` is just looking at it.

### Taking Out a Part

```rust,editable
fn main() {
    let s = "hello world";
    println!("{}", &s[0..5]); // hello
    println!("{}", &s[6..]);  // world
}
```

This is written just like slicing an array.

### Careful with Characters beyond Plain English

```rust,should_panic
fn main() {
    let s = "éclair";
    println!("{}", &s[0..2]); // é
    println!("{}", &s[0..1]); // Panics!
}
```

The numbers here don't count characters; they count **bytes**. A byte is 8 bits, and it's the unit computers use to measure the size of data. English letters, digits, and the symbols on your keyboard take up 1 byte each, while other characters take up more. An accented letter such as `é` usually takes 2, a Chinese character usually takes 3, and an emoji usually takes 4 or more:

```ignore
byte 0, 1 ---> é
byte 2    ---> c
```

`0..2` is exactly the whole `é`. `0..1` cuts through the middle of it, and what's left isn't any character at all, so Rust panics.

Curly quotes and emoji can turn up in ordinary English text too, so don't slice strings by number for now. Chapter 8, Episode 5 teaches a safer way.

## Recap

- A string written in double quotes has type `&str` (a string slice).
- A `&str` is a window just like a `&[i32]`, except that it looks at a string.
- A function that takes a string should have a `&str` parameter.
- The numbers in `&s[a..b]` are byte positions; cutting through the middle of a character panics.

Congratulations on finishing Chapter 2! 🎉 You can now put steps into functions and process a whole row of data. In the next chapter, we'll design types of our own, so that the data in our programs looks more like it does in the real world.
