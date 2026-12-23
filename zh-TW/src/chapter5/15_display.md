# `Display` `trait`

## 本集目標

讓自己的型別可以用 `{}` 印出來。

## 正文

`{}` 和 `{:?}` 分別對應兩個 `trait`：

| 寫法 | `trait` | 給誰看 | 怎麼得到 |
|---|---|---|---|
| `{:?}` | `Debug` | 寫程式的人 | 可以 `derive` |
| `{}` | `Display` | 使用程式的人 | 要自己寫 |

`Debug` 只要把欄位照樣列出來就好，所以編譯器能代勞。但「給使用者看的樣子」只有你知道。座標要寫成 `(3, 7)` 還是「東經 3 度」？編譯器猜不到。

```rust,editable
use std::fmt;

struct Point {
    x: i32,
    y: i32,
}

impl fmt::Display for Point {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

fn main() {
    let p = Point { x: 3, y: 7 };
    println!("我在 {}", p); // 我在 (3, 7)
}
```

`fmt` 方法的簽名是固定的，看起來有點長，逐一拆開：

- `f: &mut fmt::Formatter`：一塊輸出用的區域，把文字寫進去就對了。
- `write!(f, ...)`：用法和 `println!` 一樣，只是寫到 `f` 裡，不換行。
- `fmt::Result`：寫入有可能失敗，所以回傳 `Result`。它是標準庫取的別名，不用寫兩個型別參數。`write!` 剛好就回傳它，因此後面不加分號。

### 順便得到 `to_string`

```rust,editable
fn main() {
    let s: String = 42.to_string();
    println!("{} 有 {} 個 bytes", s, s.len());
}
```

有 `Display` 的型別，都會自動有 `.to_string()`，可以變成 `String`。上面的 `Point` 也有，我們根本沒寫。

這是因為標準庫裡有類似這樣的一段：

```rust,ignore
impl<T: Display> ToString for T {
    // 用 Display 產生文字
}
```

「對於**所有**有 `Display` 的型別 `T`，都替它實作 `ToString`。」一口氣涵蓋一整群型別，這種 `impl` 叫做 **blanket implementation**（毯子式實作），像一條大毯子蓋住所有符合條件的型別。

## 重點整理

- `Display` 對應 `{}`，給使用者看，要自己實作。
- 實作時寫一個 `fmt` 方法，用 `write!` 把內容寫進去。
- 有 `Display` 就自動有 `.to_string()`。
- `impl<T: 條件> 某trait for T` 叫做 blanket implementation。
