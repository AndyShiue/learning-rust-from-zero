# supertrait

## 本集目標

讓一種能力建立在另一種能力之上。

## 正文

想做一個「可以加框印出來」的能力。要加框，首先得能印出來：

```rust,editable
use std::fmt::{self, Display};

trait Framed: Display {
    fn print_framed(&self) {
        println!("┌────────────");
        println!("│ {}", self);
        println!("└────────────");
    }
}

struct Notice(String);

impl Display for Notice {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "公告：{}", self.0)
    }
}

impl Framed for Notice {}

fn main() {
    Notice(String::from("今天放假")).print_framed();
}
```

（`use std::fmt::{self, Display};` 一次帶進 `fmt` 本身和裡面的 `Display`。）

`trait Framed: Display` 的意思是：**想要有 `Framed`，必須先有 `Display`**。`Display` 就叫 `Framed` 的 **supertrait**，反過來，`Framed` 是 `Display` 的 **subtrait**。

正因為有這個保證，`print_framed` 的預設實作才能直接用 `{}` 印出 `self`。

要注意，supertrait 是「條件」，不是「贈品」。實作 `Framed` 不會自動得到 `Display`，要自己另外實作，漏掉就不能編譯。

`Framed` 的方法都有預設實作，所以 `impl Framed for Notice {}` 的大括號是空的。

### 早就看過的例子

`Copy` 在標準庫裡的定義大致上是：

```rust,ignore
trait Copy: Clone {}
```

能自動複製，前提是能手動複製。這就是為什麼第 4 章第 7 集總是把兩個一起寫：`#[derive(Clone, Copy)]`。只寫 `Copy` 的話，`Clone` 這個條件沒有滿足，就會編譯失敗。

泛型函數也因此方便一點：約束寫了 `T: Copy`，就一定也能用 `clone`。

## 重點整理

- `trait A: B` 表示實作 `A` 之前，必須先實作 `B`；`B` 是 `A` 的 supertrait。
- 在 `A` 的預設實作裡，可以使用 `B` 的能力。
- supertrait 是條件，不會自動實作。
- `Copy: Clone` 就是一個例子。
