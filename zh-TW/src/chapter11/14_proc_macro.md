# proc macro

## 本集目標

知道 `#[derive(...)]` 背後是怎麼做到的。

## 正文

`macro_rules!` 只能比對樣子再替換。但 `#[derive(Debug)]` 需要知道 `struct` 有哪些欄位，一個一個處理。這需要更強的工具：**procedural macro**，簡稱 proc macro。

它是一個普通的 Rust 函數，收下一段程式碼，回傳另一段程式碼：

```ignore
程式碼 ---> 你寫的函數 ---> 新的程式碼
```

在編譯的時候，編譯器會真的去執行這個函數。

這一集只介紹概念。實際寫一個需要另外的專案和工具，有需要時再找專門的教學。

### 三種形式

**一、derive**：在原本的東西旁邊，**多加**一段程式碼，通常是 `impl`。

```rust,ignore
#[proc_macro_derive(Hello)]
pub fn derive_hello(input: TokenStream) -> TokenStream {
    // input 是 struct 的定義，回傳 impl Hello for ... 的程式碼
}

// 使用
#[derive(Hello)]
struct Point { x: i32 }
```

**二、attribute**：把標記的東西**換成**別的。

```rust,ignore
#[proc_macro_attribute]
pub fn log(attr: TokenStream, item: TokenStream) -> TokenStream {
    // item 是被標記的函數，回傳修改過的函數
}

// 使用
#[log]
fn work() {}
```

下一章會看到的 `#[tokio::main]` 就是這一種。

**三、像函數一樣呼叫**（function-like）：和 `macro_rules!` 用起來一樣，但能力更強。

```rust,ignore
#[proc_macro]
pub fn my_macro(input: TokenStream) -> TokenStream {
    input // 什麼都不做，原樣放回去
}

// 使用
my_macro!(println!("巨集原樣輸出這行程式碼"));
```

`TokenStream` 是切成一小塊一小塊的程式碼，例如 `struct`、`Point`、`{`、`x`、`:`、`i32`、`}`。

### 實際上怎麼寫？

- 要放在專門的 `crate`，在 `Cargo.toml` 的 `[lib]` 寫上 `proc-macro = true`。
- 直接處理一小塊一小塊的東西很累，大家都用 `syn` 把它解析成有結構的資料，再用 `quote` 產生程式碼。

### 知道這個有什麼用？

- 看到不認識的 `#[derive(Something)]`，就知道它是在替你產生 `impl`，可以去查那個 `crate` 的文件。
- 想知道巨集到底變成什麼，可以安裝 `cargo-expand`，它會把展開後的程式碼印出來。
- 用了很多 proc macro 的專案編譯比較慢，因為要先編譯和執行它們。

## 重點整理

- proc macro 是在編譯時期執行的函數，收程式碼，回傳程式碼。
- derive 是多加，attribute 是替換，第三種像函數一樣呼叫。
- 要放在專門的 `crate`，通常搭配 `syn` 和 `quote`。
