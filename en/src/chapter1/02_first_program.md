# Your First Program

## Goal of This Episode

Create a project with Cargo and run the first Rust program of your life.

## Main Text

### Creating a Project

Rust comes with a tool called **Cargo**. It's a bit like a butler: it creates projects, compiles programs, and runs them for you. Open a terminal and type:

```bash
cargo new hello
```

Cargo creates a folder called `hello`. Open it with VS Code (or any text editor you like), and you'll find two important files inside:

- **`Cargo.toml`**: the project's settings file, which records things like the project's name. For now, just know it exists.
- **`src/main.rs`**: this is where your code goes.

### A Look at Your First Program

Open `src/main.rs`. Cargo has already written a program for you:

```rust,editable
fn main() {
    println!("Hello, world!");
}
```

You only need to recognize two parts for now:

- `fn main() { ... }` is the program's **entry point**. The program starts here, and what's inside the curly braces is what it does. Every program in Chapter 1 goes inside this pair of braces.
- `println!("...");` prints the text between the double quotes to the screen.

The semicolon `;` at the end of a line is like the period at the end of a sentence. It means "that's all for this one".

### Running It

Go back to the terminal, enter the folder, and tell Cargo to run the program:

```bash
cd hello
cargo run
```

`Hello, world!` appears on the screen. Your first Rust program is running!

### What Did Cargo Just Do?

A `.rs` file is written for people to read; the computer's processor doesn't understand it. So it first has to be translated into a file the computer can run directly. This translation is called **compiling**, and the tool that does it is `rustc`, the compiler we checked in the last episode.

You don't need to call `rustc` yourself. `cargo run` compiles your program and then runs it, all in one step.

The compiler doesn't only translate; it also checks. If your program contains a mistake it can detect, it **refuses to translate** and tells you what's wrong. Rust's compiler is especially strict, and we'll be dealing with it a lot from now on.

### Change It and Run It Again

Change the text between the double quotes, save the file, and run `cargo run` again:

```rust,editable
fn main() {
    println!("Hello, Rust!");
}
```

Whatever you change it to, that's what gets printed. Programming goes back and forth like this: tell the computer what to do, run it, then change it again.

## Recap

- `cargo new name` creates a project, and the code lives in `src/main.rs`.
- `fn main()` is the program's entry point, and `println!` prints text to the screen.
- **Compiling** translates code people can read into a file the computer can run, checking for mistakes along the way.
- `cargo run` compiles and runs your program.
