# 步驟 4：查詢與統計

新的需求：每一類各花了多少錢？順便把「執行指令」這件事補上。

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
    // 每一類花了多少，由多到少
    fn expenses_by_category(&self) -> Vec<(&str, u64)> {
        let mut totals: HashMap<&str, u64> = HashMap::new();
        for entry in &self.entries {
            if entry.kind == Kind::Expense {
                *totals.entry(&entry.category).or_insert(0) += u64::from(entry.amount);
            }
        }

        let mut totals: Vec<_> = totals.into_iter().collect();
        totals.sort(); // 先照名稱排，金額相同時順序才會固定
        totals.sort_by_key(|(_, total)| std::cmp::Reverse(*total));
        totals
    }
}

// 讓一筆帳可以直接印出來
impl fmt::Display for Entry {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let kind = match self.kind {
            Kind::Income => "收入",
            Kind::Expense => "支出",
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
            String::from("記好了")
        }
        Command::List => {
            let lines: Vec<String> = ledger.entries.iter().map(|e| e.to_string()).collect();
            lines.join("\n")
        }
        Command::Stats => {
            let totals = ledger.expenses_by_category();
            let lines: Vec<String> =
                totals.iter().map(|(name, total)| format!("{}：{}", name, total)).collect();
            lines.join("\n")
        }
    }
}

fn main() {
    let mut ledger = Ledger { entries: Vec::new() };
    for (category, amount) in [("飲食", 120), ("交通", 30), ("飲食", 80), ("書", 450)] {
        let entry = Entry {
            kind: Kind::Expense,
            category: category.to_string(),
            amount,
            note: String::new(),
        };
        println!("{}", execute(&mut ledger, Command::Add(entry)));
    }
    println!("--- 列表 ---\n{}", execute(&mut ledger, Command::List));
    println!("--- 統計 ---\n{}", execute(&mut ledger, Command::Stats));
}
```

（上一步的 `Balance` 在這裡先省略，下一步會全部放在一起。）

## 這一步的想法

**負責計算的部分，不要碰螢幕。** `execute` 沒有直接 `println!`，而是把結果用 `String` 還給你。現在看起來多此一舉，但這是整個專案最重要的決定。因為它不知道自己是在終端機裡，還是在別的地方，所以之後才能測試它，也才能把它放到網路上。

**`HashMap` 的順序不固定。** 直接印出來的話，每次執行的順序可能都不一樣。所以要放進 `Vec` 排序。`sort_by_key` 會保留原本的先後順序，先照名稱排，再照金額排，金額相同的就會依名稱排列。`Reverse` 是把大小顛倒，讓多的在前面。
