# 步驟 2：用型別描述資料

新的需求：記住每一筆帳，包括是收入還是支出、屬於哪一類、多少錢、備註是什麼。

先不管怎麼輸入，只想一件事：**一筆帳是什麼？**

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
        category: String::from("薪水"),
        amount: 30000,
        note: String::new(),
    });
    ledger.add(Entry {
        kind: Kind::Expense,
        category: String::from("飲食"),
        amount: 120,
        note: String::from("午餐"),
    });
    println!("結餘 {}", ledger.balance());
}
```

## 這一步的想法

**讓錯誤的資料根本寫不出來。** 也可以只用一個 `i64`，正數是收入，負數是支出。但這樣每個使用它的人，都要記得這個規則。改用 `Kind`，忘記處理其中一種的話，`match` 就會編譯失敗。金額用 `u32`，就不會出現「支出負一百元」這種奇怪的東西。

**每個方法只借需要的東西。** `add` 收下整個 `Entry`，因為帳本要擁有它。`balance` 只是看看，所以用 `&self`。光看簽名，就知道哪些動作會改變帳本。

**結餘是算出來的，不是存起來的。** 如果另外存一個 `total` 欄位，就要小心每次修改都同步更新，忘了一次就會對不上。等到真的發現太慢，再考慮存起來。
