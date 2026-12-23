# A Brief Introduction to `thiserror` / `anyhow`

## Goal of This Episode

Use the community's tools to save repetitive work with errors.

## Main Text

For the `ConfigError` in Episode 3, we had to write a whole pile of code just for `Display`, `Error`, and `From`. They're almost always written the same way, so they're just right for a macro.

### `thiserror`: Defining Errors

```bash
cargo add thiserror
```

```rust,editable
# extern crate thiserror;
#
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum ConfigError {
    #[error("can't read the configuration file")]
    Read(#[from] std::io::Error),

    #[error("the configured value isn't a number")]
    Parse(#[from] ParseIntError),

    #[error("the configured value is too small: {0}")]
    TooSmall(i32),
}

fn load(path: &str) -> Result<i32, ConfigError> {
    let n = std::fs::read_to_string(path)?.trim().parse()?;
    if n < 10 {
        return Err(ConfigError::TooSmall(n));
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("{}", e);
    }
}
```

- `#[error("...")]` generates `Display`. `{0}` is field number 0, and for a field with a name, write `{name}`.
- `#[from]` generates `From`, and also uses the field as the `source`.

What's generated is the same as what you'd write yourself, and people using it can't tell the difference at all.

### `anyhow`: Using Errors

```bash
cargo add anyhow
```

When writing an application, you only want to know "what went wrong". `anyhow` is a more convenient `Box<dyn Error>`:

```rust,editable
# extern crate anyhow;
#
use anyhow::{Context, Result, bail};

fn load(path: &str) -> Result<i32> {
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("failed to read {}", path))?;
    let n: i32 = text.trim().parse().context("the content isn't a number")?;
    if n < 10 {
        bail!("the number is too small: {}", n);
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("{}", e);   // Prints only the outermost layer
        println!("{:#}", e); // Prints the causes too
    }
}
```

- `anyhow::Result<T>` is `Result<T, anyhow::Error>`, and `?` works on any error.
- `.context("...")` adds an explanation: what we were doing at the time. If all you see is "the file doesn't exist", you have no idea which file it was.
- `.with_context(closure)` does the same, but only puts that string together when there really is an error.
- `bail!("...")` is shorthand for `return Err(...)`.

### How to Choose

- **Library**: use `thiserror`, so that people using it can tell which kind of error it is.
- **Application**: use `anyhow`, and concentrate on making the message clear.

You can use both together. The library part of a project defines its errors with `thiserror`, and the outermost `main` collects them with `anyhow`.

## Recap

- `thiserror` generates `Display`, `Error`, and `From` with derive, and suits libraries.
- `anyhow` can hold any error, adds explanations with `context`, and suits applications.
