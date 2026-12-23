# 檔案 `mod`

## 本集目標

把模組搬到自己的檔案。

## 正文

模組變長之後，就該給它一個自己的檔案。只要把大括號換成分號：

```rust,ignore
// src/main.rs
mod temperature; // 內容在 temperature.rs

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
}
```

```rust,ignore
// src/temperature.rs
pub fn to_fahrenheit(c: f64) -> f64 {
    c * 1.8 + 32.0
}
```

`mod temperature;` 告訴 Rust：「有一個模組叫 `temperature`，去同名的檔案找它的內容。」

`temperature.rs` 裡**不用再寫** `mod temperature { ... }`，檔案本身就是那個模組。多寫了，就會變成 `temperature::temperature`。

### 忘了宣告，檔案就不存在

建立檔案之後，一定要在某個地方寫 `mod 名字;`，不然 Rust 根本不會看它。每個檔案只要宣告**一次**，其他地方要用的時候，用 `use` 或路徑就好。初學者常常每個檔案都寫一次 `mod`，這是不對的。

### 模組底下的模組

```ignore
src/
|-- main.rs         寫著 mod shop;
|-- shop.rs         寫著 pub mod drinks; 和 pub mod food;
+-- shop/
    |-- drinks.rs
    +-- food.rs
```

`shop` 底下的模組，放在 `shop/` 資料夾裡。

你也會看到另一種放法，把 `shop.rs` 換成 `shop/mod.rs`。兩種意思一樣，不過前一種比較好，因為編輯器裡不會同時開著一堆都叫 `mod.rs` 的檔案。

### `main.rs` 和 `lib.rs`

`crate` 有兩種：

- **binary `crate`**：可以執行的程式，從 `src/main.rs` 開始。
- **library `crate`**：給別人使用的函式庫，從 `src/lib.rs` 開始，沒有 `main`。

一個專案可以兩個都有，這是很常見的安排：主要的功能寫在 `lib.rs`，`main.rs` 只負責啟動。這時候 `main.rs` 要用專案的名字來使用函式庫，就像使用別人的 `crate` 一樣：

```rust,ignore
// src/main.rs，專案名稱是 my_project
use my_project::temperature;

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
}
```

讀一個陌生的專案時，可以先看 `lib.rs` 或 `main.rs` 裡宣告了哪些模組，就像先看一本書的目錄。

## 重點整理

- `mod 名字;` 會去找 `名字.rs`，檔案裡不用再寫 `mod`。
- 每個檔案要宣告一次，而且只要一次。
- 子模組放在同名的資料夾裡。
- `main.rs` 是執行檔的起點，`lib.rs` 是函式庫的起點。
