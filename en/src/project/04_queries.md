# Step 4: Queries and Statistics

A new requirement: how much was spent in each category? While we're at it, let's fill in the part that "executes commands".

```rust
# use std::fmt;
#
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
use std::collections::HashMap;

struct Ledger {
    entries: Vec<Entry>,
}

impl Ledger {
#     fn add(&mut self, entry: Entry) {
#         self.entries.push(entry);
#     }
#
    // How much was spent in each category, from most to least
    fn expenses_by_category(&self) -> Vec<(&str, u64)> {
        let mut totals: HashMap<&str, u64> = HashMap::new();
        for entry in &self.entries {
            if entry.kind == Kind::Expense {
                *totals.entry(&entry.category).or_insert(0) += u64::from(entry.amount);
            }
        }

        let mut totals: Vec<_> = totals.into_iter().collect();
        totals.sort(); // Sort by name first, so that the order is fixed when amounts are equal
        totals.sort_by_key(|(_, total)| std::cmp::Reverse(*total));
        totals
    }
}

// Lets an entry be printed directly
impl fmt::Display for Entry {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let kind = match self.kind {
            Kind::Income => "income",
            Kind::Expense => "expense",
        };
        write!(f, "{} {} {} {}", kind, self.category, self.amount, self.note)
    }
}

enum Command {
    Add(Entry),
    List,
    Stats,
}

fn execute(ledger: &mut Ledger, command: Command) -> String {
    match command {
        Command::Add(entry) => {
            ledger.add(entry);
            String::from("Noted")
        }
        Command::List => {
            let lines: Vec<String> = ledger.entries.iter().map(|e| e.to_string()).collect();
            lines.join("\n")
        }
        Command::Stats => {
            let totals = ledger.expenses_by_category();
            let lines: Vec<String> =
                totals.iter().map(|(name, total)| format!("{}: {}", name, total)).collect();
            lines.join("\n")
        }
    }
}

fn main() {
    let mut ledger = Ledger { entries: Vec::new() };
    let expenses = [("food", 120), ("transport", 30), ("food", 80), ("books", 450)];
    for (category, amount) in expenses {
        let entry = Entry {
            kind: Kind::Expense,
            category: category.to_string(),
            amount,
            note: String::new(),
        };
        println!("{}", execute(&mut ledger, Command::Add(entry)));
    }
    println!("--- List ---\n{}", execute(&mut ledger, Command::List));
    println!("--- Statistics ---\n{}", execute(&mut ledger, Command::Stats));
}
```

(`Balance` from the previous step is left out here for now. In the next step, we'll put everything together.)

## The Thinking behind This Step

**The part that calculates shouldn't touch the screen.** `execute` doesn't call `println!` directly, but gives the result back to you as a `String`. It looks unnecessary right now, but this is the most important decision in the whole project. Because it doesn't know whether it's in a terminal or somewhere else, we'll be able to test it later, and also put it on a network.

**The order of a `HashMap` isn't fixed.** If you print it directly, the order may be different every time you run it. So we put it in a `Vec` and sort it. `sort_by_key` keeps the original order of equal items, so by sorting by name first and then by amount, items with equal amounts are arranged by name. `Reverse` turns the comparison upside down, so that the largest comes first.
