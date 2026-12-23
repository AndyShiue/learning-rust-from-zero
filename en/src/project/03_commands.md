# Step 3: Understanding the User's Commands

We'd like to be able to type this:

```ignore
income salary 30000
expense food 120 lunch with coworkers
list
balance
```

Users may type anything. So in this step, we turn **a line of text** into **a command that's certain to be fine**, or else say clearly what's wrong with it.

```rust
# #[derive(Debug, Clone, Copy, PartialEq)]
# enum Kind {
#     Income,
#     Expense,
# }
#
# #[derive(Debug, Clone, PartialEq)]
# struct Entry {
#     kind: Kind,
#     category: String,
#     amount: u32,
#     note: String,
# }
#
use std::fmt;

#[derive(Debug)]
enum Command {
    Add(Entry),
    List,
    Balance,
}

#[derive(Debug)]
enum ParseError {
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

fn parse(line: &str) -> Result<Command, ParseError> {
    let mut words = line.split_whitespace();
    let Some(first) = words.next() else {
        return Err(ParseError::Empty);
    };

    match first {
        "income" => Ok(Command::Add(parse_entry(Kind::Income, words)?)),
        "expense" => Ok(Command::Add(parse_entry(Kind::Expense, words)?)),
        "list" => Ok(Command::List),
        "balance" => Ok(Command::Balance),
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

fn main() {
    let lines =
        ["expense food 120 lunch with An", "expense food lots", "expense", "hello", "balance"];
    for line in lines {
        match parse(line) {
            Ok(command) => println!("{:?}", command),
            Err(e) => println!("Error: {}", e),
        }
    }
}
```

(`Kind` and `Entry` are the same as in the previous step, so they're hidden.)

## The Thinking behind This Step

**Check once at the door, and that's enough.** `parse` is the only entrance through which text comes into the program. In the `Command` you get after passing it, the amount is certain to be a number, and the kind is certain to be income or expense. The rest of the program doesn't have to worry about it anymore, or check it again.

**Errors are data too.** `ParseError` records "what happened", and how to tell the user is the job of `Display`. If you want to switch to another language later, there's only one place to change. In tests, you can also check which kind of error it is, without comparing a long string of text.
