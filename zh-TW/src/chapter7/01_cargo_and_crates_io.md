# Cargo 與 crates.io

## 本集目標

用 Cargo 引入別人寫好的程式。

## 正文

`cargo new` 和 `cargo run` 你已經很熟了。`cargo run` 其實做了兩件事：先編譯，再執行。只想編譯的話，用 `cargo build`；只想檢查有沒有錯誤的話，用 `cargo check`，比較快。

### debug 和 release

平常編譯的是 **debug** 版本，編譯快，也會多做一些檢查，但程式跑得比較慢。要給別人使用時，加上 `--release`：

```bash
cargo build --release
```

編譯會久一點，但程式可能快好幾倍。想比較程式快慢時，記得用 release 版本。

做出來的程式放在 `target/debug/` 或 `target/release/` 裡，檔名就是專案的名稱。把它複製給使用同一種作業系統的人，對方通常不用安裝 Rust 就能執行。

### `Cargo.toml`

這是專案的設定檔，用的是一種叫 TOML 的格式：

```toml
[package]
name = "my_project"
version = "0.1.0"
edition = "2024"

[dependencies]
```

- `[package]`：專案的名稱、版本等等。
- `edition`：使用哪一版的 Rust 語法。Rust 每隔幾年會推出新的 edition，可以調整語法，又不會弄壞舊的專案。不同 edition 的程式可以一起使用。
- `[dependencies]`：用到了哪些別人寫的東西。

### 使用別人的 `crate`

Rust 把一份可以編譯的程式叫做 **`crate`**。大家分享的 `crate` 都放在 [crates.io](https://crates.io)，說明文件則在 [docs.rs](https://docs.rs)。

例如標準庫沒有產生亂數的功能，可以加入 `rand`：

```bash
cargo add rand
```

這個指令會在 `[dependencies]` 加上一行，寫的是目前最新的版本，所以你看到的數字可能不一樣：

```toml
[dependencies]
rand = "0.10.5"
```

之後就能在程式裡使用，Cargo 會負責下載和編譯：

```rust,editable
# extern crate rand;
#
fn main() {
    let n = rand::random_range(1..=6);
    println!("擲出 {}", n);
}
```

### 版本號

`"0.10.5"` 不是「一定要這個版本」，而是「和它相容的更新版本也可以」。版本號有三個數字，通常第一個數字改變時，表示有不相容的修改，Cargo 不會自動跳過去；開頭是 0 的時候，則看第二個數字。

偶爾也會看到更精確的寫法：`"=1.0.0"` 是只能用這一版，`">=1.2, <1.5"` 是一段範圍。平常不需要。

真正使用的版本會記在 `Cargo.lock` 裡，讓你和同事編譯出來的東西一致。這個檔案由 Cargo 管理，不用自己改。

### features

有些 `crate` 的功能可以選擇要不要開啟：

```toml
serde = { version = "1.0", features = ["derive"] }
```

沒有開啟的部分不會被編譯，可以節省時間。每個 `crate` 有哪些 features，要看它的文件。

### 兩個小幫手

安裝 Rust 的時候，通常也會附上這兩個工具：

- `cargo fmt`：把程式碼排整齊，大家的縮排和換行就會一樣。
- `cargo clippy`：找出能編譯，但可以寫得更好的地方，並告訴你怎麼改。

## 重點整理

- `cargo build` 編譯，`cargo check` 只檢查，`--release` 產生跑得快的版本。
- `Cargo.toml` 是設定檔，`[dependencies]` 列出使用的 `crate`。
- 用 `cargo add 名稱` 加入 `crate`，在 crates.io 找，在 docs.rs 看文件。
- features 用來開啟選用的功能。
- `cargo fmt` 排整齊，`cargo clippy` 給建議。
