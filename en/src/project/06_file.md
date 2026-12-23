# Step 6: Saving to a File

A new requirement: the data must still be there after the program is closed.

What format should we use? We actually already have one. The `Display` of `Entry` prints `expense food 120 lunch`, which `parse` happens to understand. So we can simply save each entry as one line, and you can even open and edit the file with Notepad.

```rust,ignore
// src/storage.rs
use crate::command::{Command, parse};
use crate::ledger::Ledger;
use std::error::Error;
use std::fmt;
use std::fs;
use std::io;
use std::path::Path;

#[derive(Debug)]
pub enum StorageError {
    Io(io::Error),
    BadLine(usize), // The number of the line we don't understand
}

impl fmt::Display for StorageError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            StorageError::Io(e) => write!(f, "can't read or write the ledger: {}", e),
            StorageError::BadLine(n) => write!(f, "can't understand line {} of the ledger", n),
        }
    }
}

impl Error for StorageError {}

impl From<io::Error> for StorageError {
    fn from(e: io::Error) -> Self {
        StorageError::Io(e)
    }
}

pub fn to_text(ledger: &Ledger) -> String {
    ledger.entries().iter().map(|entry| format!("{}\n", entry)).collect()
}

pub fn from_text(text: &str) -> Result<Ledger, StorageError> {
    let mut ledger = Ledger::default();
    for (i, line) in text.lines().enumerate() {
        match parse(line) {
            Ok(Command::Add(entry)) => ledger.add(entry),
            _ => return Err(StorageError::BadLine(i + 1)),
        }
    }
    Ok(ledger)
}

pub fn save(path: &Path, ledger: &Ledger) -> Result<(), StorageError> {
    fs::write(path, to_text(ledger))?;
    Ok(())
}

pub fn load(path: &Path) -> Result<Ledger, StorageError> {
    match fs::read_to_string(path) {
        Ok(text) => from_text(&text),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Ledger::default()),
        Err(e) => Err(e.into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_can_be_read_back() {
        let text = "income salary 1000\nexpense food 120 lunch with coworkers\n";
        let ledger = from_text(text).expect("It should be readable");
        assert_eq!(to_text(&ledger), text);
    }

    #[test]
    fn reports_the_bad_line() {
        let result = from_text("income salary 1000\nsome nonsense\n");
        assert!(matches!(result, Err(StorageError::BadLine(2))));
    }
}
```

```rust,ignore
// src/lib.rs
pub mod command;
pub mod ledger;
pub mod storage;
```

```rust,ignore
// src/main.rs
use bookkeeping::command::{Command, execute, parse};
use bookkeeping::storage;
use std::error::Error;
use std::io;
use std::path::Path;

fn main() -> Result<(), Box<dyn Error>> {
    let path = Path::new("ledger.txt");
    let mut ledger = storage::load(path)?;
    println!("You can type: income, expense, list, balance, stats, quit");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "quit" {
            break;
        }
        match parse(&line) {
            Ok(command) => {
                let changed = matches!(command, Command::Add(_));
                println!("{}", execute(&mut ledger, command));
                if changed {
                    storage::save(path, &ledger)?;
                }
            }
            Err(e) => println!("Error: {}", e),
        }
    }
    Ok(())
}
```

`matches!` checks whether a value matches a pattern and returns `true` or `false`. It's like a `match` with only two results.

(`Box<dyn Error>` can hold any kind of error, so that `main` can use `?` on different error types. Chapter 11 introduces it in detail.)

## The Thinking behind This Step

**"Converting the format" and "reading and writing files" are two different things.** `to_text` and `from_text` only deal with text and don't touch the disk, so tests don't have to create real files. That leaves `save` and `load` with just a few short lines.

**A file that doesn't exist isn't necessarily an error.** When you use the program for the first time, of course there's no file yet, so we treat it as an empty ledger. But if **the file is damaged**, we must say so. If we pretended that nothing was wrong and carried on with an empty ledger, the next save would overwrite all of the user's data.

**It saves after every new entry.** This is slow, but no data is lost if the program suddenly closes. For a small tool where entries are typed by hand, this trade-off is well worth it. (There's still a small hole: if the power goes out at the very moment the file is being written, it may be only half written. A more rigorous approach is to write to another file first, and rename it once that has succeeded.)
