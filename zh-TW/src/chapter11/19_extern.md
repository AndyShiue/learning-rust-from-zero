# `extern` blocks

## 本集目標

知道 Rust 怎麼和 C 語言的程式合作。

## 正文

世界上有大量用 C 寫的程式。Rust 可以直接呼叫它們，這種跨語言的呼叫叫做 **FFI**（foreign function interface）。

### 呼叫 C 的函數

```rust,editable
unsafe extern "C" {
    fn fabs(x: f64) -> f64; // C 標準庫的絕對值
}

fn main() {
    // SAFETY: fabs 對任何 f64 都沒有問題
    let y = unsafe { fabs(-3.5) };
    println!("{}", y);
}
```

`extern "C"` 裡列出 C 函數的簽名，沒有內容，因為內容在別的地方。`"C"` 表示用 C 的方式傳遞參數和回傳值，這叫做 **ABI**。

為什麼有兩個 `unsafe`？

- 外面的 `unsafe extern`：編譯器沒辦法確認你寫的簽名和 C 那邊一致，由你保證。
- 呼叫時的 `unsafe`：C 的函數沒有 Rust 的檢查，由你保證使用正確。

如果某個函數怎麼呼叫都沒問題，可以標上 `safe`，之後就不用寫 `unsafe`：

```rust,editable
unsafe extern "C" {
    safe fn fabs(x: f64) -> f64;
}

fn main() {
    println!("{}", fabs(-3.5));
}
```

除了函數，這個區塊也能宣告 C 那邊的全域變數，寫成 `static 名稱: 型別;`。

### 讓 C 呼叫 Rust

```rust,editable
#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    println!("{}", add(1, 2)); // Rust 自己也能用
}
```

Rust 編譯時會把函數的名稱改得很複雜，避免重複。`no_mangle` 要它保留原本的名稱，C 才找得到。因為可能和別人撞名，所以要寫成 `#[unsafe(...)]`。

### 實際上會怎麼用？

要傳遞的 `struct` 必須加上 `#[repr(C)]`，字串和 `Vec` 也要先轉換，因為 C 不認識它們。這些工作有工具可以幫忙：`bindgen` 從 C 的標頭檔產生 Rust 的宣告，`cbindgen` 則是反過來。

很多有名的 C 函式庫，也已經有人包裝成好用的 `crate`，直接用就可以了。

## 重點整理

- `unsafe extern "C" { ... }` 宣告別的語言提供的函數。
- 呼叫它們需要 `unsafe`，除非標上 `safe`。
- `#[unsafe(no_mangle)] pub extern "C" fn` 讓 C 可以呼叫 Rust 的函數。
