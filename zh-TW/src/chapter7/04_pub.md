# `pub` 可見性

## 本集目標

決定哪些東西給外面用。

## 正文

規則其實只有一條：**沒有加 `pub` 的東西，只有所在的模組和它裡面的子模組能用。**

所以同一個模組裡可以互相使用；子模組也可以使用外層模組的私有東西；但外面看不進來。

### `struct` 的欄位要分別決定

```rust,editable
mod bank {
    pub struct Account {
        pub owner: String,
        balance: i32, // 私有
    }

    impl Account {
        pub fn new(owner: String) -> Self {
            Self { owner, balance: 0 }
        }

        pub fn deposit(&mut self, amount: i32) {
            if amount > 0 {
                self.balance += amount;
            }
        }

        pub fn balance(&self) -> i32 {
            self.balance
        }
    }
}

fn main() {
    let mut a = bank::Account::new(String::from("小明"));
    a.deposit(100);
    a.deposit(-9999); // 不會有作用
    println!("{} 有 {} 元", a.owner, a.balance());
    // a.balance = 1000000; // 不行，balance 是私有的
}
```

`pub struct` 只公開型別的名字，**欄位還是私有的**，要一個一個加。tuple `struct` 也一樣，例如 `pub struct Point(pub i32, pub i32);`。`impl` 區塊本身則不用加，要公開哪個方法，就加在那個方法前面。

為什麼要把 `balance` 藏起來？因為這樣就能**保證**它永遠不會被亂改。想改餘額，只能透過 `deposit`，而 `deposit` 會檢查金額。如果餘額有問題，只需要看 `bank` 這個模組，不用找遍整個專案。

有私有欄位的 `struct`，外面也不能用 `Account { ... }` 直接建立，所以通常會提供 `new`。

### `enum` 和 `trait` 是整組公開

`pub enum` 的所有變體都會跟著公開，因為藏起一部分的話，別人就沒辦法寫出完整的 `match`。

`pub trait` 的方法也全部跟著公開，因為規格本來就是要給別人看的。

### 介於中間的公開

- `pub(crate)`：整個 `crate` 都能用，但別的 `crate` 看不到。
- `pub(super)`：上一層模組能用。
- `pub(in crate::某個::路徑)`：指定的範圍能用，比較少見。

`pub(crate)` 很常用，表示「這是我們內部共用的工具，不是給使用者的」。

### 使用 `trait` 的方法，要先把它帶進來

```rust,editable
mod animal {
    pub trait Speak {
        fn speak(&self);
    }

    pub struct Dog;

    impl Speak for Dog {
        fn speak(&self) {
            println!("汪");
        }
    }
}

use animal::Speak; // 拿掉這行，下面就不能呼叫 speak

fn main() {
    animal::Dog.speak();
}
```

方法屬於某個 `trait` 時，要先 `use` 那個 `trait` 才能呼叫。以後看到文件明明寫著有這個方法，編譯器卻說找不到，先檢查是不是漏了 `use`。

### 公開的部分就是 API

一個 `crate` 公開的所有東西，合起來就是它的 **API**（application programming interface），也就是別人和它打交道的方式。你用 `Vec` 時，只需要知道 `push`、`len` 這些 API，不必知道裡面怎麼安排記憶體。也因為你不知道，標準庫的作者才能改進內部，而不會弄壞你的程式。

所以養成習慣：**先全部私有，確定需要時才公開**。加上 `pub` 很容易，要收回來就難了。

## 重點整理

- 預設是私有的，只有自己的模組和子模組可以用。
- `pub struct` 的欄位要分別加 `pub`；`pub enum`、`pub trait` 則整組公開。
- 私有欄位可以保證資料不會被外面亂改。
- `pub(crate)` 只在自己的 `crate` 裡公開。
- 要用 `trait` 的方法，那個 `trait` 必須在作用域裡。
