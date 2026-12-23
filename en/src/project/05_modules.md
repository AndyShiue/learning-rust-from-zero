# Step 5: Splitting into Modules, and Adding Tests

The program is already over a hundred lines long, and clearly falls into two parts: **the ledger itself**, and **understanding commands**. It's time to put them in separate places.

```ignore
src/
|-- lib.rs        which modules there are
|-- ledger.rs     the ledger: doesn't know that "commands" exist
|-- command.rs    commands: uses the ledger
+-- main.rs       interacts with the user
```

```rust,ignore
// src/lib.rs
pub mod command;
pub mod ledger;
```

```rust,ignore
// src/ledger.rs
use std::cmp::Reverse;
use std::collections::HashMap;
use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Kind {
    Income,
    Expense,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Entry {
    pub kind: Kind,
    pub category: String,
    pub amount: u32,
    pub note: String,
}

impl fmt::Display for Entry {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let kind = match self.kind {
            Kind::Income => "income",
            Kind::Expense => "expense",
        };
        write!(f, "{} {} {}", kind, self.category, self.amount)?;
        if !self.note.is_empty() {
            write!(f, " {}", self.note)?;
        }
        Ok(())
    }
}

#[derive(Debug, Default, PartialEq)]
pub struct Ledger {
    entries: Vec<Entry>, // No pub
}

impl Ledger {
    pub fn add(&mut self, entry: Entry) {
        self.entries.push(entry);
    }

    pub fn entries(&self) -> &[Entry] {
        &self.entries
    }

    pub fn balance(&self) -> i64 {
        self.entries
            .iter()
            .map(|e| match e.kind {
                Kind::Income => i64::from(e.amount),
                Kind::Expense => -i64::from(e.amount),
            })
            .sum()
    }

    pub fn expenses_by_category(&self) -> Vec<(&str, u64)> {
        let mut totals: HashMap<&str, u64> = HashMap::new();
        for entry in self.entries.iter().filter(|e| e.kind == Kind::Expense) {
            *totals.entry(&entry.category).or_insert(0) += u64::from(entry.amount);
        }

        let mut totals: Vec<_> = totals.into_iter().collect();
        totals.sort();
        totals.sort_by_key(|(_, total)| Reverse(*total));
        totals
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn entry(kind: Kind, category: &str, amount: u32) -> Entry {
        Entry { kind, category: category.to_string(), amount, note: String::new() }
    }

    #[test]
    fn balance_subtracts_expenses() {
        let mut ledger = Ledger::default();
        assert_eq!(ledger.balance(), 0);
        ledger.add(entry(Kind::Income, "salary", 1000));
        ledger.add(entry(Kind::Expense, "food", 300));
        assert_eq!(ledger.balance(), 700);
    }

    #[test]
    fn categories_are_sorted_by_total() {
        let mut ledger = Ledger::default();
        ledger.add(entry(Kind::Expense, "transport", 30));
        ledger.add(entry(Kind::Expense, "food", 50));
        ledger.add(entry(Kind::Expense, "transport", 40));
        ledger.add(entry(Kind::Income, "salary", 1000));
        assert_eq!(ledger.expenses_by_category(), [("transport", 70), ("food", 50)]);
    }
}
```

```rust,ignore
// src/command.rs
use crate::ledger::{Entry, Kind, Ledger};
use std::error::Error;
use std::fmt;

#[derive(Debug, PartialEq)]
pub enum Command {
    Add(Entry),
    List,
    Balance,
    Stats,
}

#[derive(Debug, PartialEq)]
pub enum ParseError {
    Empty,
    UnknownCommand(String),
    Missing(&'static str),
    BadAmount(String),
}

impl fmt::Display for ParseError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ParseError::Empty => write!(f, "please enter a command"),
            ParseError::UnknownCommand(word) => write!(f, "don't understand \"{}\"", word),
            ParseError::Missing(name) => write!(f, "the {} is missing", name),
            ParseError::BadAmount(word) => write!(f, "\"{}\" isn't a valid amount", word),
        }
    }
}

impl Error for ParseError {}

pub fn parse(line: &str) -> Result<Command, ParseError> {
    let mut words = line.split_whitespace();
    match words.next().ok_or(ParseError::Empty)? {
        "income" => Ok(Command::Add(parse_entry(Kind::Income, words)?)),
        "expense" => Ok(Command::Add(parse_entry(Kind::Expense, words)?)),
        "list" => Ok(Command::List),
        "balance" => Ok(Command::Balance),
        "stats" => Ok(Command::Stats),
        other => Err(ParseError::UnknownCommand(other.to_string())),
    }
}

fn parse_entry<'a>(
    kind: Kind,
    mut words: impl Iterator<Item = &'a str>,
) -> Result<Entry, ParseError> {
    let category = words.next().ok_or(ParseError::Missing("category"))?;
    let word = words.next().ok_or(ParseError::Missing("amount"))?;
    let amount = word.parse().map_err(|_| ParseError::BadAmount(word.to_string()))?;
    let note = words.collect::<Vec<_>>().join(" ");

    Ok(Entry { kind, category: category.to_string(), amount, note })
}

pub fn execute(ledger: &mut Ledger, command: Command) -> String {
    match command {
        Command::Add(entry) => {
            ledger.add(entry);
            String::from("Noted")
        }
        Command::List => {
            let lines: Vec<String> = ledger.entries().iter().map(|e| e.to_string()).collect();
            lines.join("\n")
        }
        Command::Balance => format!("Balance: {}", ledger.balance()),
        Command::Stats => {
            let totals = ledger.expenses_by_category();
            let lines: Vec<String> =
                totals.iter().map(|(name, total)| format!("{}: {}", name, total)).collect();
            lines.join("\n")
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn understands_an_expense() {
        let expected = Entry {
            kind: Kind::Expense,
            category: String::from("food"),
            amount: 120,
            note: String::from("lunch with coworkers"),
        };
        assert_eq!(parse("expense food 120 lunch with coworkers"), Ok(Command::Add(expected)));
    }

    #[test]
    fn explains_what_is_wrong() {
        assert_eq!(parse("   "), Err(ParseError::Empty));
        assert_eq!(parse("expense food"), Err(ParseError::Missing("amount")));
        assert_eq!(parse("expense food -5"), Err(ParseError::BadAmount(String::from("-5"))));
    }
}
```

```rust,ignore
// src/main.rs
use bookkeeping::command::{execute, parse};
use bookkeeping::ledger::Ledger;
use std::io;

fn main() -> io::Result<()> {
    let mut ledger = Ledger::default();
    println!("You can type: income, expense, list, balance, stats, quit");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "quit" {
            break;
        }
        match parse(&line) {
            Ok(command) => println!("{}", execute(&mut ledger, command)),
            Err(e) => println!("Error: {}", e),
        }
    }
    Ok(())
}
```

Try it out with `cargo run`, and run the tests with `cargo test`.

(`impl Error for ParseError {}` says "this is an error type". `Error` is the `trait` shared by all error types, which Chapter 11, Episode 3 introduces. If you haven't got there yet, that's fine; it's enough to know what it means.)

## The Thinking behind This Step

**Pay attention to who uses whom.** `main` uses `command`, `command` uses `ledger`, and `ledger` doesn't know anyone. The closer something is to the core, the less it should know. If you want to change what the commands look like, you don't have to touch the ledger.

**`entries` has no `pub`.** From outside, you can only read through `entries()` and add through `add`. If we want to store them in another way later, or add checks, this is the only file that has to change.

**The thinner `main.rs` is, the better.** It's hard to test, because someone really has to type. So we put everything worth testing in the library, and `main` is only responsible for connecting it all.
