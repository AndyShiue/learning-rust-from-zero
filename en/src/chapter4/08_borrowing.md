# Borrowing: `&`

## Goal of This Episode

Let someone look at your data without handing over ownership.

## Main Text

Let's write a function that counts the characters in a piece of text:

```rust,compile_fail
fn count(text: String) -> i32 {
    let mut n = 0;
    for _ in text.chars() {
        n += 1;
    }
    n
}

fn main() {
    let s = String::from("hello");
    let n = count(s);
    println!("\"{}\" has {} characters", s, n); // Error: s was already handed over
}
```

(`.chars()` splits the text into individual `char`s for the `for` to iterate over.)

All we did was count some characters, and the text got taken away. Making a `.clone()` first would solve it, but copying the whole text just to count it is a waste. What we really want is: **here, take a look, and give it back when you're done**.

### Lending with `&`

```rust,editable
fn count(text: &String) -> i32 {
    let mut n = 0;
    for _ in text.chars() {
        n += 1;
    }
    n
}

fn main() {
    let s = String::from("hello");
    let n = count(&s);
    println!("\"{}\" has {} characters", s, n);
}
```

There's a `&` in two places:

- `text: &String`: this function wants "a borrowed `String`".
- `count(&s)`: lend `s` to it.

What `&s` produces is called a **reference**, and its type is `&String`. The act of lending something out is called **borrowing**, and a reference is the slip you get when you borrow. It records where `s` is:

```ignore
text ---> s ---> "hello" on the heap
```

`text` doesn't own the text, so nothing is cleaned up when the function ends. The owner is `s` from beginning to end.

### We've Been Using This All Along

- `&[i32]` in Chapter 2, Episode 13: borrowing a section of a row of integers.
- `&str` in Chapter 2, Episode 15: borrowing a piece of text.

Back then, we said "a slice is like a window": you can see what's there, but it isn't yours. That was borrowing.

### Look, but Don't Change

What you borrow with `&` is read-only. If you wrote `text.push_str("!")` inside `count`, it wouldn't compile. Borrowing something in order to change it is the topic of the next episode.

### There Can Be Many References

```rust,editable
fn main() {
    let s = String::from("notice");
    let a = &s;
    let b = &s;
    let c = a; // This copies the reference, not the text
    println!("{} {} {}", a, b, c);
}
```

Everyone is only looking, so it doesn't matter how many there are. A `&` reference is itself `Copy`: writing the location down once more doesn't affect the data.

### `*`: Following a Reference to the Value

A reference and a value are different types. `&i32` is "where an `i32` is", not the number itself. Adding `*` is called **dereferencing**: it follows the location to find the value:

```rust,editable
fn main() {
    let x = 42;
    let r = &x;
    println!("{}", *r + 1); // 43
}
```

You rarely need to write `*`. When you use `.` to access a field or call a method, or print something with `println!`, Rust follows the reference for you.

## Recap

- `&value` lends out a value and gives you a **reference**; ownership doesn't change.
- Write `&Type` for the parameter and `&variable` in the call.
- A `&` reference is read-only, there can be many at the same time, and it's `Copy`.
- `*` is dereferencing: it follows a reference to the value; most of the time, Rust does it for you.
