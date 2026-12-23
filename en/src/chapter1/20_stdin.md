# `stdin`

## Goal of This Episode

Have a program read keyboard input. For this episode, just copy the code; there's no need to understand every part.

## Main Text

So far, every value in our programs has been written in advance. This time, let's have the user type one in:

```rust,noplayground
fn main() {
    println!("Please enter your name:");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("Failed to read input");

    println!("Hello, {}!", input.trim());
}
```

A web page has no keyboard input for the program to read, so run this one on your own computer with `cargo run`. It looks like this:

```ignore
Please enter your name:
Andy
Hello, Andy!
```

### What Each Line Is For

1. `let mut input = String::new();` prepares an empty text variable to hold the input.
2. `std::io::stdin().read_line(&mut input).expect("Failed to read input");` waits for the user to type a line and press Enter, then puts that line into `input`.
3. `input.trim()` removes the whitespace at both ends. When the user presses Enter, a new-line character gets read in as well, and `.trim()` takes care of that too.

There are several symbols here that we haven't covered: `::`, `&mut`, and `.expect()`. Each of them involves ideas from later on, and explaining them now would only raise more questions. For now, treat these three lines as a **black box**: know what goes in and what comes out. As we learn more, we'll take it apart piece by piece.

In fact, that's how we've been using `println!` all along: use it first, understand it gradually.

## Recap

- The fixed recipe for reading a line of input: create an empty `input`, then `read_line`, then `.trim()`.
- Just copy it for now; each part will be explained later.
- `.trim()` removes whitespace and new lines from both ends.
