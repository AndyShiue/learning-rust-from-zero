# Step 2: Describing the Data with Types

A new requirement: remember every entry, including whether it's income or an expense, which category it belongs to, how much it is, and a note.

Let's not worry about how it's entered yet, and think about just one thing: **what is an entry?**

```rust,editable
#[derive(Debug, Clone, Copy, PartialEq)]
enum Kind {
    Income,
    Expense,
}

#[derive(Debug, Clone, PartialEq)]
struct Entry {
    kind: Kind,
    category: String,
    amount: u32,
    note: String,
}

struct Ledger {
    entries: Vec<Entry>,
}

impl Ledger {
    fn new() -> Self {
        Self { entries: Vec::new() }
    }

    fn add(&mut self, entry: Entry) {
        self.entries.push(entry);
    }

    fn balance(&self) -> i64 {
        let mut total = 0;
        for entry in &self.entries {
            match entry.kind {
                Kind::Income => total += i64::from(entry.amount),
                Kind::Expense => total -= i64::from(entry.amount),
            }
        }
        total
    }
}

fn main() {
    let mut ledger = Ledger::new();
    ledger.add(Entry {
        kind: Kind::Income,
        category: String::from("salary"),
        amount: 30000,
        note: String::new(),
    });
    ledger.add(Entry {
        kind: Kind::Expense,
        category: String::from("food"),
        amount: 120,
        note: String::from("lunch"),
    });
    println!("Balance: {}", ledger.balance());
}
```

## The Thinking behind This Step

**Make wrong data impossible to write in the first place.** We could have used a single `i64`, with positive numbers for income and negative ones for expenses. But then everyone who uses it would have to remember that rule. With `Kind`, if you forget to handle one of the two, the `match` fails to compile. And with `u32` for the amount, strange things like "an expense of minus one hundred dollars" can't appear.

**Each method borrows only what it needs.** `add` takes a whole `Entry`, because the ledger is going to own it. `balance` only takes a look, so it uses `&self`. Just from the signatures, you can tell which actions change the ledger.

**The balance is calculated, not stored.** If there were a separate `total` field, we'd have to be careful to update it together with every change, and if we forgot even once, the two would no longer agree. Consider storing it only when you find that it's really too slow.
