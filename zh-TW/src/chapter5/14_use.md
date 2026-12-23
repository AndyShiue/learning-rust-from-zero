# `use` 基礎

## 本集目標

看懂 `::` 組成的路徑，並用 `use` 縮短它。

## 正文

標準庫有很多東西，為了好找，它們像資料夾一樣分類放在**模組**裡。`std::fmt::Display` 就是「`std` 裡面的 `fmt` 裡面的 `Display`」。`std` 是標準庫（standard library）的縮寫，`fmt` 是 format。

每次都寫全名很累，可以用 `use` 帶進來：

```rust,editable
use std::fmt::Display;

fn show<T: Display>(x: T) {
    println!("【{}】", x);
}

fn main() {
    show(42);
    show("你好");
}
```

（`Display` 是「可以用 `{}` 印出來」的能力，下一集會仔細介紹。）

`use` 只是讓你可以寫短一點，不會多做什麼事，也不會讓程式變慢。不寫 `use`，直接用全名 `T: std::fmt::Display`，效果完全一樣。

### 帶到哪一層都可以

```rust,editable
use std::fmt;

fn show<T: fmt::Display>(x: T) {
    println!("【{}】", x);
}

fn main() {
    show(42);
}
```

這次只帶進 `fmt`，用的時候寫 `fmt::Display`。`use` 帶進來的，就是最後那個名字。

### 為什麼 `Vec` 不用 `use`？

`Vec` 的全名其實是 `std::vec::Vec`，`String` 是 `std::string::String`。它們太常用了，所以 Rust 會自動替每個檔案帶進來。這份自動帶入的清單叫做 **prelude**，裡面還有 `Option`、`Some`、`None`、`Result`、`Ok`、`Err`、`Clone` 等等。

讀別人的檔案時，先看最上面的 `use`，就能大概知道這個檔案會做什麼。怎麼寫自己的模組，第 7 章會教。

## 重點整理

- `std::fmt::Display` 這種寫法是路徑，用 `::` 一層一層往下。
- `use 路徑;` 之後，可以只寫最後的名字。
- 最常用的東西放在 prelude，會自動帶入。
