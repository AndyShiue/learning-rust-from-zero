# Step 7: Swapping Out the Way It's Saved

`main` has put on weight again. The rule "only save when something changed" is in `main`, where it can't be tested. We'd also really like to test "what happens when **saving fails**", but we can't very well break a real disk.

The solution is not to depend directly on "a file", but on "**something that can store things**":

```rust,ignore
// src/storage.rs
use crate::command::{Command, parse};
use crate::ledger::Ledger;
use std::error::Error;
use std::fmt;
use std::fs;
use std::io;
use std::path::PathBuf;

pub trait Storage {
    fn load(&self) -> Result<Ledger, StorageError>;
    fn save(&mut self, ledger: &Ledger) -> Result<(), StorageError>;
}

pub struct FileStorage {
    path: PathBuf,
}

impl FileStorage {
    pub fn new(path: impl Into<PathBuf>) -> Self {
        Self { path: path.into() }
    }
}

impl Storage for FileStorage {
    fn load(&self) -> Result<Ledger, StorageError> {
        match fs::read_to_string(&self.path) {
            Ok(text) => from_text(&text),
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Ledger::default()),
            Err(e) => Err(e.into()),
        }
    }

    fn save(&mut self, ledger: &Ledger) -> Result<(), StorageError> {
        fs::write(&self.path, to_text(ledger))?;
        Ok(())
    }
}

#[derive(Debug)]
pub enum StorageError {
    Io(io::Error),
    BadLine(usize),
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

With `Storage`, we can move the rule out of `main` and into a new type, `App`:

```rust,ignore
// src/app.rs
use crate::command::{Command, ParseError, execute, parse};
use crate::ledger::Ledger;
use crate::storage::{Storage, StorageError};
use std::error::Error;
use std::fmt;

pub struct App<S> {
    ledger: Ledger,
    storage: S,
}

impl<S: Storage> App<S> {
    pub fn open(storage: S) -> Result<Self, StorageError> {
        let ledger = storage.load()?;
        Ok(Self { ledger, storage })
    }

    // Takes a line of text, and returns the text to show the user
    pub fn handle(&mut self, line: &str) -> Result<String, AppError> {
        let command = parse(line)?;
        let changed = matches!(command, Command::Add(_));
        let reply = execute(&mut self.ledger, command);
        if changed {
            self.storage.save(&self.ledger)?;
        }
        Ok(reply)
    }
}

#[derive(Debug)]
pub enum AppError {
    Parse(ParseError),
    Storage(StorageError),
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            AppError::Parse(e) => write!(f, "{}", e),
            AppError::Storage(e) => write!(f, "{}", e),
        }
    }
}

impl Error for AppError {}

impl From<ParseError> for AppError {
    fn from(e: ParseError) -> Self {
        AppError::Parse(e)
    }
}

impl From<StorageError> for AppError {
    fn from(e: StorageError) -> Self {
        AppError::Storage(e)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io;

    // Only stores things in memory, and remembers how many times it saved
    #[derive(Default)]
    struct FakeStorage {
        saves: usize,
        broken: bool,
    }

    impl Storage for FakeStorage {
        fn load(&self) -> Result<Ledger, StorageError> {
            Ok(Ledger::default())
        }

        fn save(&mut self, _ledger: &Ledger) -> Result<(), StorageError> {
            if self.broken {
                return Err(io::Error::other("the disk is full").into());
            }
            self.saves += 1;
            Ok(())
        }
    }

    #[test]
    fn saves_only_when_something_changed() {
        let mut app = App::open(FakeStorage::default()).expect("Failed to open");
        app.handle("expense food 120").expect("It should succeed");
        app.handle("balance").expect("It should succeed");
        assert_eq!(app.storage.saves, 1);
    }

    #[test]
    fn tells_the_user_when_saving_fails() {
        let storage = FakeStorage { saves: 0, broken: true };
        let mut app = App::open(storage).expect("Failed to open");
        let result = app.handle("expense food 120");
        assert!(matches!(result, Err(AppError::Storage(_))));
    }
}
```

```rust,ignore
// src/lib.rs
pub mod app;
pub mod command;
pub mod ledger;
pub mod storage;
```

```rust,ignore
// src/main.rs
use bookkeeping::app::App;
use bookkeeping::storage::FileStorage;
use std::error::Error;
use std::io;

fn main() -> Result<(), Box<dyn Error>> {
    let mut app = App::open(FileStorage::new("ledger.txt"))?;
    println!("You can type: income, expense, list, balance, stats, quit");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "quit" {
            break;
        }
        match app.handle(&line) {
            Ok(reply) => println!("{}", reply),
            Err(e) => println!("Error: {}", e),
        }
    }
    Ok(())
}
```

## The Thinking behind This Step

**Depend on "what it can do", not "what it is".** All `App` asks for is `S: Storage`. For real use, we give it a file, and in tests, we give it a fake. If we want to switch to a database later, we just write another `impl Storage`, and `App` doesn't change at all.

**When do you actually need a `trait`?** You don't have to prepare a `trait` everywhere in advance. There was nothing wrong with using a file directly in Step 6. This extra layer is only worth adding once a **second** implementation really appears, which here is the fake storage for testing.

**One problem is still unsolved.** If saving fails, the user sees an error, but the entry has already been added to the ledger in memory. Think about how you'd handle it. You could take it out again on failure, or save first and only then add it. Every approach has its price, and this is the kind of decision you have to make when designing.
