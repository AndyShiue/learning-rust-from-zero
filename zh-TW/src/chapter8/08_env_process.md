# `std::env` / `std::process`

## 本集目標

接收使用者在指令後面加的參數，以及告訴系統程式有沒有成功。

## 正文

### 命令列參數

`cargo build --release` 的 `build` 和 `--release`，就是傳給 `cargo` 的參數。我們的程式也能收：

```rust,editable
use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("{:?}", args);

    match args.get(1) {
        Some(name) => println!("你好，{}", name),
        None => println!("請在後面加上名字"),
    }
}
```

第 0 個是程式自己的名字，從第 1 個開始才是使用者輸入的。用 `cargo run` 時，參數要放在 `--` 後面：

```bash
cargo run -- 小明
```

參數很多時，自己處理會很麻煩，大家通常會用 `clap` 這個 `crate`。

### 環境變數

環境變數是系統提供給程式的設定，例如使用者的資料夾在哪裡：

```rust,editable
use std::env;

fn main() {
    match env::var("PATH") {
        Ok(value) => println!("PATH 有 {} 個 bytes", value.len()),
        Err(_) => println!("沒有設定"),
    }
}
```

### 結束的狀態

程式結束時，會交給系統一個數字：0 表示成功，其他表示失敗。別的程式會根據它，決定要不要繼續下一步。

```rust,should_panic
use std::process;

fn main() {
    let ok = false;
    if !ok {
        eprintln!("設定檔有問題");
        process::exit(1); // 立刻結束，狀態是 1
    }
}
```

`process::exit` 會**立刻**結束，後面的東西都不會執行，也不會清理任何值（`Drop` 不會跑）。所以平常比較建議讓 `main` 回傳 `Result`，回傳 `Err` 時，狀態會自動變成失敗。

### `eprintln!`

`eprintln!` 和 `println!` 用法一樣，但印到另一個地方，叫做**標準錯誤**。平常看起來沒有差別，但使用者把輸出存成檔案時，就只會存到 `println!` 的內容，錯誤訊息仍然顯示在畫面上。

所以習慣是：**結果用 `println!`，錯誤訊息用 `eprintln!`**。

## 重點整理

- `env::args()` 取得命令列參數，第 0 個是程式名稱。
- `env::var("名稱")` 取得環境變數，回傳 `Result`。
- `process::exit(數字)` 立刻結束程式，0 是成功。
- 錯誤訊息用 `eprintln!`。
