# The `Error` `trait`

## Goal of This Episode

Handle all sorts of different errors in a consistent way.

## Main Text

A single function may have many kinds of errors: reading a file gives an `io::Error`, and converting to a number gives a `ParseIntError`. How should the return type be written?

### The Easiest Way: `Box<dyn Error>`

The standard library has a `trait` called `std::error::Error`, and nearly all error types have it. So we can use the `dyn` from Episode 1:

```rust,editable
use std::error::Error;
use std::fs;

fn read_number(path: &str) -> Result<i32, Box<dyn Error>> {
    let text = fs::read_to_string(path)?; // io::Error
    let n = text.trim().parse()?;         // ParseIntError
    if n < 0 {
        return Err("the number can't be negative".into()); // Just use a string
    }
    Ok(n)
}

fn main() {
    match read_number("number.txt") {
        Ok(n) => println!("Read {}", n),
        Err(e) => println!("Failed: {}", e),
    }
}
```

`?` automatically calls `From` to convert, and the standard library already has a conversion from any `Error` to `Box<dyn Error>`, and even from `&str` and `String`. So `?` works directly on any error.

`main` can also return `Result<(), Box<dyn Error>>`, which is very convenient for writing small tools.

The disadvantage is that callers only know that "there was an error", and can hardly handle each kind separately. If they really need to, they can guess whether it's a certain type:

```rust,ignore
if let Some(io_error) = e.downcast_ref::<std::io::Error>() {
    // It's an io::Error
}
```

This only checks the outermost layer. If the `io::Error` is wrapped inside another error, it won't be found.

### Defining Your Own Error Type

If you want callers to be able to handle each kind, use an `enum`. We did this once in Chapter 5, Episode 19, and now we'll make it a proper `Error`:

```rust,editable
use std::error::Error;
use std::fmt;
use std::fs;
use std::num::ParseIntError;

#[derive(Debug)]
enum ConfigError {
    Read(std::io::Error),
    Parse(ParseIntError),
    TooSmall(i32),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ConfigError::Read(_) => write!(f, "can't read the configuration file"),
            ConfigError::Parse(_) => write!(f, "the configured value isn't a number"),
            ConfigError::TooSmall(n) => write!(f, "the configured value is too small: {}", n),
        }
    }
}

impl Error for ConfigError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            ConfigError::Read(e) => Some(e),
            ConfigError::Parse(e) => Some(e),
            ConfigError::TooSmall(_) => None,
        }
    }
}

impl From<std::io::Error> for ConfigError {
    fn from(e: std::io::Error) -> Self {
        ConfigError::Read(e)
    }
}

impl From<ParseIntError> for ConfigError {
    fn from(e: ParseIntError) -> Self {
        ConfigError::Parse(e)
    }
}

fn load(path: &str) -> Result<i32, ConfigError> {
    let n = fs::read_to_string(path)?.trim().parse()?;
    if n < 10 {
        return Err(ConfigError::TooSmall(n));
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("Error: {}", e);
        if let Some(cause) = e.source() {
            println!("Cause: {}", cause);
        }
    }
}
```

`Display` and `Debug` are supertraits of `Error` (Chapter 5, Episode 21): you need those two before you can have `Error`. All of its own methods have default implementations, so in its simplest form, you only need `impl Error for ConfigError {}`.

`source` is "the error that caused this error". The outer message says "can't read the configuration file", and `source` says "the file doesn't exist". Follow it down layer by layer, and you'll find the root cause.

### How to Choose

- You're writing an application, and errors are only printed for people to read: `Box<dyn Error>`.
- You're writing a library, and others may want to handle each kind: define your own `enum`.

If errors have to be passed between threads, you'll see `Box<dyn Error + Send + Sync>`, which adds those two conditions.

Defining your own takes a lot of writing. Episode 15 introduces two `crate`s that can save you most of the work.

## Recap

- `Error` is the `trait` shared by all error types, and requires `Display` and `Debug` first.
- `Box<dyn Error>` can hold any error, and works very well with `?`.
- Errors defined with an `enum` let others handle each kind; use `source` to point out the cause.
