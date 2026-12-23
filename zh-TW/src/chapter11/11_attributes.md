# attribute 總覽

## 本集目標

整理 `#[...]` 這種寫法，認識常見的幾種。

## 正文

`#[derive(Debug)]`、`#[test]`、`#[repr(u8)]`，這些都叫 **attribute**，是給編譯器或工具看的標記。

### 兩種位置

```rust,editable
#![allow(unused_variables)] // 有驚嘆號：作用在「包含它的東西」，這裡是整個檔案

#[derive(Debug)] // 沒有驚嘆號：作用在「下一個東西」
struct Point {
    x: i32,
}

fn main() {
    let a = 5;
    println!("{:?}", Point { x: 1 });
}
```

有 `!` 的通常放在檔案最前面。

### 控制警告

| 寫法 | 意思 |
|---|---|
| `#[allow(名稱)]` | 不要警告這件事 |
| `#[warn(名稱)]` | 要警告 |
| `#[deny(名稱)]` | 當成錯誤，不讓它編譯 |
| `#[expect(名稱)]` | 這裡應該會有警告，不用顯示；如果沒有，反而要告訴我 |

編譯器的警告裡會寫出名稱，例如 `dead_code` 是「寫了卻沒有用到」，`unused_variables` 是「變數沒有用到」。

### 條件編譯：`#[cfg(...)]`

符合條件才編譯，不符合就當作這段程式碼**不存在**：

```rust,editable
#[cfg(windows)]
fn clear_command() -> &'static str {
    "cls"
}

#[cfg(not(windows))]
fn clear_command() -> &'static str {
    "clear"
}

fn main() {
    println!("清除畫面的指令是 {}", clear_command());
}
```

兩個函數同名，但一次只會有一個存在。`#[cfg(test)]` 也是同樣的東西：只在測試時才編譯。

### `#[must_use]`

提醒別人不要忽略回傳值：

```rust,editable
#[must_use]
fn add_tax(price: i32) -> i32 {
    price * 105 / 100
}

fn main() {
    add_tax(100); // 編譯時會有警告：結果沒有用到
    println!("{}", add_tax(100));
}
```

`Result` 就有這個標記，所以忘記處理錯誤時會看到警告。真的不需要的話，寫 `let _ = ...;` 表示你是故意的。

### 其他會看到的

| 寫法 | 意思 |
|---|---|
| `#[inline]` | 建議編譯器把函數的內容直接放到呼叫的地方，省掉跳過去的時間 |
| `#[deprecated(note = "...")]` | 不建議再使用，使用的人會看到警告 |
| `#[non_exhaustive]` | 以後可能會再增加變體或欄位，其他 `crate` 要預留處理 |
| `#[repr(C)]` | 照 C 語言的規則安排欄位，和 C 溝通時使用 |

平常 Rust 會自由調整欄位在記憶體裡的順序來節省空間，`#[repr(C)]` 則是固定順序。

另外，`/// 說明` 其實是 `#[doc = "說明"]` 的簡寫，所以文件註解也是一種 attribute。`//! 說明` 則是 `#![doc = "說明"]`，剛好對應有沒有驚嘆號的兩種位置。

## 重點整理

- `#[...]` 標記下一個東西，`#![...]` 標記包含它的整體。
- `allow`、`warn`、`deny` 控制警告。
- `#[cfg(條件)]` 不符合條件時，那段程式碼等於不存在。
- `#[must_use]` 提醒不要忽略回傳值。
