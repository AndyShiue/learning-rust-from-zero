# 步驟 5：拆成模組，加上測試

程式已經超過一百行了，而且明顯分成兩個部分：**帳本本身**，和**看懂指令**。現在可以分開放了。

```ignore
src/
|-- lib.rs        有哪些模組
|-- ledger.rs     帳本：不知道有「指令」這回事
|-- command.rs    指令：會用到帳本
+-- main.rs       和使用者互動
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
            Kind::Income => "收入",
            Kind::Expense => "支出",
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
    entries: Vec<Entry>, // 沒有 pub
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
        ledger.add(entry(Kind::Income, "薪水", 1000));
        ledger.add(entry(Kind::Expense, "飲食", 300));
        assert_eq!(ledger.balance(), 700);
    }

    #[test]
    fn categories_are_sorted_by_total() {
        let mut ledger = Ledger::default();
        ledger.add(entry(Kind::Expense, "交通", 30));
        ledger.add(entry(Kind::Expense, "飲食", 50));
        ledger.add(entry(Kind::Expense, "交通", 40));
        ledger.add(entry(Kind::Income, "薪水", 1000));
        assert_eq!(ledger.expenses_by_category(), [("交通", 70), ("飲食", 50)]);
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
            ParseError::Empty => write!(f, "請輸入指令"),
            ParseError::UnknownCommand(word) => write!(f, "看不懂「{}」", word),
            ParseError::Missing(name) => write!(f, "少了{}", name),
            ParseError::BadAmount(word) => write!(f, "「{}」不是正確的金額", word),
        }
    }
}

impl Error for ParseError {}

pub fn parse(line: &str) -> Result<Command, ParseError> {
    let mut words = line.split_whitespace();
    match words.next().ok_or(ParseError::Empty)? {
        "收入" => Ok(Command::Add(parse_entry(Kind::Income, words)?)),
        "支出" => Ok(Command::Add(parse_entry(Kind::Expense, words)?)),
        "列表" => Ok(Command::List),
        "結餘" => Ok(Command::Balance),
        "統計" => Ok(Command::Stats),
        other => Err(ParseError::UnknownCommand(other.to_string())),
    }
}

fn parse_entry<'a>(
    kind: Kind,
    mut words: impl Iterator<Item = &'a str>,
) -> Result<Entry, ParseError> {
    let category = words.next().ok_or(ParseError::Missing("分類"))?;
    let word = words.next().ok_or(ParseError::Missing("金額"))?;
    let amount = word.parse().map_err(|_| ParseError::BadAmount(word.to_string()))?;
    let note = words.collect::<Vec<_>>().join(" ");

    Ok(Entry { kind, category: category.to_string(), amount, note })
}

pub fn execute(ledger: &mut Ledger, command: Command) -> String {
    match command {
        Command::Add(entry) => {
            ledger.add(entry);
            String::from("記好了")
        }
        Command::List => {
            let lines: Vec<String> = ledger.entries().iter().map(|e| e.to_string()).collect();
            lines.join("\n")
        }
        Command::Balance => format!("結餘 {}", ledger.balance()),
        Command::Stats => {
            let totals = ledger.expenses_by_category();
            let lines: Vec<String> =
                totals.iter().map(|(name, total)| format!("{}：{}", name, total)).collect();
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
            category: String::from("飲食"),
            amount: 120,
            note: String::from("和同事 吃午餐"),
        };
        assert_eq!(parse("支出 飲食 120 和同事 吃午餐"), Ok(Command::Add(expected)));
    }

    #[test]
    fn explains_what_is_wrong() {
        assert_eq!(parse("   "), Err(ParseError::Empty));
        assert_eq!(parse("支出 飲食"), Err(ParseError::Missing("金額")));
        assert_eq!(parse("支出 飲食 -5"), Err(ParseError::BadAmount(String::from("-5"))));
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
    println!("可以輸入：收入、支出、列表、結餘、統計、離開");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "離開" {
            break;
        }
        match parse(&line) {
            Ok(command) => println!("{}", execute(&mut ledger, command)),
            Err(e) => println!("錯誤：{}", e),
        }
    }
    Ok(())
}
```

用 `cargo run` 試用，用 `cargo test` 執行測試。

（`impl Error for ParseError {}` 是在說「這是一種錯誤型別」。`Error` 是所有錯誤型別共同的 `trait`，第 11 章第 3 集會介紹。還沒讀到也沒關係，知道這個意思就好。）

## 這一步的想法

**注意誰使用誰。** `main` 使用 `command`，`command` 使用 `ledger`，而 `ledger` 誰都不認識。越核心的東西，應該知道得越少。想改變指令的樣子，不需要動到帳本。

**`entries` 沒有 `pub`。** 外面只能透過 `entries()` 讀取，透過 `add` 新增。以後想換成別的存放方式，或是加上檢查，只要改這一個檔案。

**`main.rs` 越薄越好。** 它很難測試，因為需要有人真的打字。所以把所有值得測試的東西都放進函式庫，`main` 只負責把它們接起來。
