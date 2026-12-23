# `std::env` / `std::process`

## Goal of This Episode

Receive the arguments users add after a command, and tell the system whether the program succeeded.

## Main Text

### Command-line Arguments

In `cargo build --release`, `build` and `--release` are arguments passed to `cargo`. Our own programs can receive them too:

```rust,editable
use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("{:?}", args);

    match args.get(1) {
        Some(name) => println!("Hello, {}", name),
        None => println!("Please add a name at the end"),
    }
}
```

Number 0 is the name of the program itself, and what the user typed starts from number 1. With `cargo run`, put the arguments after `--`:

```bash
cargo run -- Ming
```

When there are many arguments, handling them yourself is a lot of trouble, and people usually use the `crate` called `clap`.

### Environment Variables

Environment variables are settings that the system provides to programs, such as where the user's folder is:

```rust,editable
use std::env;

fn main() {
    match env::var("PATH") {
        Ok(value) => println!("PATH has {} bytes", value.len()),
        Err(_) => println!("It isn't set"),
    }
}
```

### The Exit Status

When a program ends, it hands the system a number: 0 means success, and anything else means failure. Other programs use it to decide whether to go on to the next step.

```rust,should_panic
use std::process;

fn main() {
    let ok = false;
    if !ok {
        eprintln!("There's a problem with the configuration file");
        process::exit(1); // Ends immediately, with status 1
    }
}
```

`process::exit` ends the program **immediately**. Nothing after it runs, and no values are cleaned up (`Drop` doesn't run). So it's normally better to have `main` return a `Result`. When it returns an `Err`, the status automatically becomes a failure.

### `eprintln!`

`eprintln!` is used in the same way as `println!`, but it prints to another place called **standard error**. Normally you can't see any difference. But when a user saves the output to a file, only what `println!` printed is saved, and the error messages still appear on the screen.

So the custom is: **`println!` for results, `eprintln!` for error messages**.

## Recap

- `env::args()` gets the command-line arguments; number 0 is the program's name.
- `env::var("NAME")` gets an environment variable and returns a `Result`.
- `process::exit(number)` ends the program immediately; 0 means success.
- Use `eprintln!` for error messages.
