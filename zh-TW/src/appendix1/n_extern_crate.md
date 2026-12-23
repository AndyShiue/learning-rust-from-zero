# `extern crate`

## 本集目標

看懂舊程式裡的 `extern crate`。

## 正文

> 補充第 7 章。

讀比較舊的程式時，檔案開頭可能會看到：

```rust,ignore
extern crate rand;
```

它的意思是「我要使用 `rand` 這個外部的 `crate`」。以前每個外部 `crate` 都要寫一次。現在只要在 `Cargo.toml` 的 `[dependencies]` 裡列出來就可以直接用，所以**平常不必寫**。

它不會幫你下載東西，`Cargo.toml` 還是要寫。

### 和 `use` 不一樣

- `extern crate rand;`：讓程式認識 `rand` 這個 `crate`。
- `use rand::random_range;`：把裡面的名字帶進來，讓你少打一點字。

也可以在認識的時候順便取別名：`extern crate rand as random;`。現在寫成 `use rand as random;` 就好。

### 現在還會用到的地方

有些很少見的情況還需要它，例如在不使用標準庫的程式裡，用 `extern crate alloc;` 取得 `Vec` 和 `String`。

另外，這份教學使用外部 `crate` 的範例，開頭也藏了一行 `extern crate`。那是因為我會自動測試每一個範例，而測試工具不是透過 Cargo 執行，需要這一行才找得到。你把範例複製到自己的專案時，可以把它刪掉。

## 重點整理

- `extern crate` 是讓程式認識外部 `crate` 的舊寫法，現在只要寫 `Cargo.toml`。
- `use` 是把名字帶進來，和它不一樣。

恭喜你完成了第一部！🎉 從第一個 `println!` 到這裡，你已經走過 Rust 最核心的部分。接下來你完全可以自己找有興趣的東西來讀或寫。

第二部會介紹比較進階的主題：多執行緒、進階的語言功能，以及非同步。它們沒有比較神祕，只是比較少在日常的程式裡一次全部用到。
