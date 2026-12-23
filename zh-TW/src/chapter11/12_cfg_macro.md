# `cfg!` 巨集

## 本集目標

在 `if` 裡判斷編譯的條件。

## 正文

上一集的 `#[cfg]` 會決定一段程式碼存不存在。如果只是想知道「是或不是」，可以用 `cfg!`：

```rust,editable
fn main() {
    let sep = if cfg!(windows) { '\\' } else { '/' };
    println!("路徑的分隔符號是 {}", sep);

    if cfg!(debug_assertions) {
        println!("這是開發用的版本");
    }
}
```

`cfg!(條件)` 會在編譯時期變成 `true` 或 `false`。`debug_assertions` 在平常的 `cargo run` 是 `true`，加上 `--release` 就是 `false`。

### 差別

| | `#[cfg(...)]` | `cfg!(...)` |
|---|---|---|
| 是什麼 | attribute，標記一段程式碼 | 巨集，得到 `bool` |
| 不符合的程式碼 | 不存在，不會檢查 | 還在，**兩邊都要能編譯** |

如果某個函數只在 Windows 上才有，在 `if cfg!(windows)` 裡呼叫它，在其他系統上還是會編譯失敗，因為那一段程式碼還在。這種情況就要用 `#[cfg]`。

### 常見的條件

- `windows`、`unix`，或 `target_os = "macos"`。
- `target_arch = "x86_64"`：處理器的種類。
- `debug_assertions`：是不是開發用的版本。
- `test`：是不是正在測試。
- `feature = "名稱"`：有沒有開啟某個 feature。

可以組合：`all(a, b)` 是都要，`any(a, b)` 是任何一個，`not(a)` 是相反。

## 重點整理

- `cfg!(條件)` 得到編譯時期就決定好的 `bool`。
- 兩個分支都會被檢查；只存在於某個系統的東西要用 `#[cfg]`。
