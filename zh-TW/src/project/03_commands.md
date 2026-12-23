# 步驟 3：看懂使用者的指令

我們希望可以這樣輸入：

```ignore
收入 薪水 30000
支出 飲食 120 和同事吃午餐
列表
結餘
```

使用者什麼都可能打。所以在這一步，要把**一行文字**變成**確定沒問題的指令**，或是清楚地說出哪裡有問題。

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
            ParseError::Empty => write!(f, "請輸入指令"),
            ParseError::UnknownCommand(word) => write!(f, "看不懂「{}」", word),
            ParseError::Missing(name) => write!(f, "少了{}", name),
            ParseError::BadAmount(word) => write!(f, "「{}」不是正確的金額", word),
        }
    }
}

fn parse(line: &str) -> Result<Command, ParseError> {
    let mut words = line.split_whitespace();
    let Some(first) = words.next() else {
        return Err(ParseError::Empty);
    };

    match first {
        "收入" => Ok(Command::Add(parse_entry(Kind::Income, words)?)),
        "支出" => Ok(Command::Add(parse_entry(Kind::Expense, words)?)),
        "列表" => Ok(Command::List),
        "結餘" => Ok(Command::Balance),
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

fn main() {
    for line in ["支出 飲食 120 和同事 吃午餐", "支出 飲食 很多", "支出", "你好", "結餘"] {
        match parse(line) {
            Ok(command) => println!("{:?}", command),
            Err(e) => println!("錯誤：{}", e),
        }
    }
}
```

（`Kind` 和 `Entry` 與上一步相同，所以藏起來了。）

## 這一步的想法

**在門口檢查一次就好。** `parse` 是文字進入程式的唯一入口。通過之後得到的 `Command`，裡面的金額一定是數字，種類一定是收入或支出。後面的程式不用再擔心，也不用重複檢查。

**錯誤也是資料。** `ParseError` 記錄的是「發生了什麼事」，要怎麼告訴使用者，是 `Display` 的工作。之後想改成英文，只要改一個地方。測試的時候，也可以檢查是哪一種錯誤，不用比對一長串文字。
