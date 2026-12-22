# supertrait

## 本集目標

學會用 supertrait 定義 `trait` 之間的依賴關係，理解 `Copy: Clone` 以及 `DerefMut: Deref` 的設計原理。

## 概念說明

有時候一個 `trait` 需要建立在另一個 `trait` 的基礎之上。

### supertrait 語法

```rust,noplayground
trait Summarize: std::fmt::Display {
    fn summary(&self) -> String;
}
#
# fn main() {}
```

`Summarize: Display` 的意思是：「要實作 `Summarize`，你必須先實作 `Display`。」`Display` 就是 `Summarize` 的 **supertrait**，反過來說，`Summarize` 是 `Display` 的 **subtrait**。

好處是在 `Summarize` 的預設實作或使用者程式碼裡，可以確定 `self` 一定實作了 `Display`。

注意：**實作 `Summarize` 不會自動幫你實作 `Display`**。你必須自己手動實作 `Display`，然後才能實作 `Summarize`。supertrait 只是一個「前提條件」，不是「自動贈送」。

### `Copy: Clone`

第 4 章學過 `Copy` 和 `Clone`。它們之間就是 supertrait 的關係：

```rust,noplayground
trait Copy: Clone { }
#
# fn main() {}
```

這表示：**要實作 `Copy`，必須先實作 `Clone`。**

為什麼？因為 `Copy` 是一種「自動複製」的能力，而 `Clone` 是「手動複製」的能力。邏輯上，如果你能自動複製，那你也一定能手動複製。所以 `Copy` 要求 `Clone` 作為前提。

這就是為什麼 `#[derive(Copy, Clone)]` 會同時寫上兩個。以下方的 `Point` 為例，只寫 `derive(Copy)` 會失敗，因為它沒有用其他方式實作 `Clone`。如果手動實作了 `Clone`，就可以單獨 derive `Copy`。

### `DerefMut: Deref`

第 23 集學的 `DerefMut` 也是一樣的道理——`DerefMut` 的 supertrait 是 `Deref`。要能可變解參考，前提是先要能不可變解參考。所以實作了 `DerefMut` 的型別一定也實作了 `Deref`。

## 範例程式碼

```rust,editable
use std::fmt::Display;
use std::fmt::Formatter;

// 定義一個 supertrait：Summarize 要求 Display
trait Summarize: Display {
    fn summary(&self) -> String {
        // supertrait bound 要求 Display，
        // 所以 Rust 也會透過 ToString 提供 .to_string()
        let full = self.to_string();
        // 把字元收進 Vec，用「字元數」判斷長度
        // （字串的 .len() 算的是 byte 數）
        let mut chars = Vec::new();
        for c in full.chars() {
            chars.push(c);
        }
        if chars.len() > 10 {
            let mut s = String::new();
            // 取前 10 個字元
            for c in &chars[..10] {
                s.push(*c);
            }
            s.push_str("...");
            s
        } else {
            full
        }
    }
}

struct Article {
    title: String,
    content: String,
}

// 必須先實作 Display（supertrait）
impl Display for Article {
    fn fmt(&self, f: &mut Formatter) -> std::fmt::Result {
        write!(f, "{}: {}", self.title, self.content)
    }
}

// 然後才能實作 Summarize
impl Summarize for Article {}

// Copy: Clone 的示範
#[derive(Debug, Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let article = Article {
        title: String::from("Rust"),
        content: String::from("一門很棒的程式語言，值得學習"),
    };

    // 用 Display（supertrait）
    println!("完整：{}", article);

    // 使用 Summarize 的預設實作：
    // .to_string() 來自 ToString，而 Display 讓它可以使用。
    println!("摘要：{}", article.summary());

    // Copy 需要 Clone 的示範
    let p = Point { x: 1, y: 2 };
    let p2 = p; // copy（自動複製）
    let p3 = p.clone(); // clone（手動複製）也可以用
    println!("{:?} {:?} {:?}", p, p2, p3);
}
```

## 重點整理

- `trait A: B` 表示「要實作 `A`，必須先實作 `B`」——`B` 是 `A` 的 supertrait，`A` 是 `B` 的 subtrait。
- `Copy: Clone`——實作 `Copy` 的型別也必須實作 `Clone`；兩者通常一起 derive，但 `Clone` 也可以手動實作。
- `DerefMut: Deref`——要能可變解參考，必須先能不可變解參考。
- 實作 subtrait 不會自動實作 supertrait——你必須自己先寫 `impl Supertrait`。
- subtrait 的預設實作裡，可以依賴 supertrait 保證的能力。
