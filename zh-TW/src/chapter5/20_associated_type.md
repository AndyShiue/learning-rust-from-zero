# associated type

## 本集目標

讓 `trait` 裡有一個「由實作者決定」的型別。

## 正文

想替各種容器定義一個共同的能力：「給我第一個元素」。問題是，元素的型別每種容器都不同。

可以用上兩集的型別參數，寫成 `trait Container<T>`。但那樣一來，同一個容器就能同時是 `Container<i32>` 和 `Container<String>`。這不合理：一個裝數字的清單，元素就是數字，只有**一個答案**。

這種情況用 **associated type**（關聯型別）：

```rust,editable
trait Container {
    type Item;

    fn first(&self) -> Option<&Self::Item>;
}

struct Numbers {
    data: Vec<i32>,
}

impl Container for Numbers {
    type Item = i32;

    fn first(&self) -> Option<&Self::Item> {
        self.data.first()
    }
}

fn main() {
    let n = Numbers { data: vec![10, 20] };
    println!("{:?}", n.first()); // Some(10)
}
```

- `trait` 裡的 `type Item;`：「實作的人要告訴我，元素是什麼型別。」
- `impl` 裡的 `type Item = i32;`：「我的元素是 `i32`。」
- `Self::Item`：在簽名裡使用那個型別。

### 要用哪一個？

想像 `trait` 是一個函數：角括號裡的型別參數是**輸入**，associated type 是**輸出**。

| | 型別參數 `Trait<T>` | associated type |
|---|---|---|
| 誰決定 | 使用的人 | 實作的人 |
| 同一個型別可以實作幾次 | 每個 `T` 一次 | 只有一次 |
| 例子 | `From<T>`：可以從很多種型別轉換過來 | `Container`：元素只有一種 |

判斷的方法是問：「對同一個型別來說，合理的答案有很多個，還是只有一個？」

### 在約束裡指定

```rust,editable
# trait Container {
#     type Item;
#     fn first(&self) -> Option<&Self::Item>;
# }
#
# struct Numbers {
#     data: Vec<i32>,
# }
#
# impl Container for Numbers {
#     type Item = i32;
#     fn first(&self) -> Option<&Self::Item> {
#         self.data.first()
#     }
# }
#
use std::fmt::Display;

// 元素一定要是 i32
fn first_or_zero(c: &impl Container<Item = i32>) -> i32 {
    match c.first() {
        Some(n) => *n,
        None => 0,
    }
}

// 元素是什麼都行，只要能印
fn show_first(c: &impl Container<Item: Display>) {
    if let Some(x) = c.first() {
        println!("第一個是 {}", x);
    }
}

fn main() {
    let n = Numbers { data: vec![10, 20] };
    println!("{}", first_or_zero(&n));
    show_first(&n);
}
```

- `Container<Item = i32>`：`Item` 必須剛好是 `i32`。
- `Container<Item: Display>`：`Item` 必須有 `Display`。

第 6 章的 `Iterator` 就是靠 associated type 說明「每次會給你什麼」，到時候會經常看到 `Iterator<Item = i32>` 這種寫法。

## 重點整理

- `trait` 裡寫 `type Item;`，實作時用 `type Item = 型別;` 決定。
- 用 `Self::Item` 來使用它。
- 一個型別只有一個合理答案時用 associated type，有很多個時用型別參數。
- 約束可以寫 `Trait<Item = 型別>` 或 `Trait<Item: 某trait>`。
