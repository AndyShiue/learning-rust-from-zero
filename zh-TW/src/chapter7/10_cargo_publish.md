# `cargo publish`

## 本集目標

了解 `crate` 是怎麼分享出去的，以及版本號的意義。

## 正文

這一集不一定要動手做，但了解流程之後，會更明白自己使用的 `crate` 是怎麼來的。

### 發布的步驟

1. 在 [crates.io](https://crates.io) 用 GitHub 帳號登入，建立一個 token（一串代替密碼的文字）。
2. 執行 `cargo login`，貼上 token。
3. 在 `Cargo.toml` 補上說明：

   ```toml
   [package]
   name = "my_math"
   version = "0.1.0"
   edition = "2024"
   description = "一些數學工具"
   license = "MIT"
   repository = "https://github.com/yourname/my_math"
   ```

   `description` 和 `license` 是必要的。`license` 說明別人可以怎麼使用你的程式，沒有授權條款，別人就不能放心使用。Rust 的 `crate` 很常寫 `"MIT OR Apache-2.0"`，也就是兩種任選一種。

4. 放一個 `README.md` 介紹怎麼使用，crates.io 會把它顯示在頁面上。
5. 用 `cargo test` 和 `cargo doc` 確認程式和文件都沒有問題。
6. 用 `cargo publish --dry-run` 演練一遍，再用 `cargo package --list` 看看會送出哪些檔案，別把不該公開的東西放進去。
7. 確定之後，執行 `cargo publish`。

發布出去的版本**不能刪除，也不能覆蓋**，因為可能已經有人在用了。真的有問題時，可以用 `cargo yank` 標記「請不要再使用這個版本」，已經在用的人不受影響。

### 版本號是一種承諾

版本號 `1.4.2` 的三個數字，分別叫做 major、minor、patch，各有約定好的意思，稱為 **SemVer**（語意化版本）：

| 改了什麼 | 改哪個數字 | 例子 |
|---|---|---|
| 修正錯誤，用法沒變 | patch | 1.4.2 → 1.4.3 |
| 新增功能，舊的用法還能用 | minor | 1.4.2 → 1.5.0 |
| 舊的用法可能壞掉 | major | 1.4.2 → 2.0.0 |

開頭是 0 的版本表示還在試驗，第二個數字改變，就可能不相容。

`cargo update` 敢自動幫你更新，就是因為相信大家會遵守這個約定。

### 什麼算是「不相容」？

不只是刪掉函數。以下這些也可能弄壞別人的程式：

- 改了公開函數的參數或回傳型別。
- 替公開的 `enum` 加上新變體，別人的 `match` 就漏了一種。
- 替 `trait` 加上沒有預設實作的方法。
- 型別原本有 `Copy`，後來拿掉了。
- 說明文件寫好的行為改變了。

這也是為什麼第 4 集說要先全部私有。沒有公開的部分，想怎麼改都不算破壞承諾。

## 重點整理

- 用 `cargo publish` 發布到 crates.io，發布後不能刪除。
- 版本號 major.minor.patch 表示修改的影響程度。
- 改變公開的 API 或文件寫明的行為，都可能是不相容的修改。

恭喜你完成了第 7 章！🎉 現在你知道一個 Rust 專案是怎麼組織起來的了。隨便打開一個開源專案，應該都能從 `Cargo.toml` 和 `lib.rs` 找到入口，順著模組一路讀下去。下一章會帶你認識標準庫裡最常用的工具，讓程式能做更多實際的事。
