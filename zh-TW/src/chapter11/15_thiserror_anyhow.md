# `thiserror` / `anyhow` 簡介

## 本集目標

用社群的工具省下處理錯誤的重複工作。

## 正文

第 3 集的 `ConfigError`，光是 `Display`、`Error`、`From` 就寫了一大堆。它們幾乎有固定的寫法，正好適合交給巨集。

### `thiserror`：定義錯誤

```bash
cargo add thiserror
```

```rust,editable
# extern crate thiserror;
#
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum ConfigError {
    #[error("無法讀取設定檔")]
    Read(#[from] std::io::Error),

    #[error("設定的值不是數字")]
    Parse(#[from] ParseIntError),

    #[error("設定的值太小：{0}")]
    TooSmall(i32),
}

fn load(path: &str) -> Result<i32, ConfigError> {
    let n = std::fs::read_to_string(path)?.trim().parse()?;
    if n < 10 {
        return Err(ConfigError::TooSmall(n));
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("{}", e);
    }
}
```

- `#[error("...")]` 產生 `Display`。`{0}` 是第 0 個欄位，有名稱的欄位就寫 `{name}`。
- `#[from]` 產生 `From`，順便把它當作 `source`。

產生出來的東西和自己寫的一樣，使用的人完全看不出差別。

### `anyhow`：使用錯誤

```bash
cargo add anyhow
```

寫應用程式時，只想知道「出了什麼事」。`anyhow` 是更方便的 `Box<dyn Error>`：

```rust,editable
# extern crate anyhow;
#
use anyhow::{Context, Result, bail};

fn load(path: &str) -> Result<i32> {
    let text = std::fs::read_to_string(path)
        .with_context(|| format!("讀取 {} 時失敗", path))?;
    let n: i32 = text.trim().parse().context("內容不是數字")?;
    if n < 10 {
        bail!("數字太小：{}", n);
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("{}", e);   // 只印最外層
        println!("{:#}", e); // 連同原因一起印
    }
}
```

- `anyhow::Result<T>` 就是 `Result<T, anyhow::Error>`，任何錯誤都能用 `?`。
- `.context("...")` 加上說明：當時在做什麼。只看到「檔案不存在」，根本不知道是哪個檔案。
- `.with_context(閉包)` 也一樣，只是真的出錯時才會去組合那段文字。
- `bail!("...")` 是 `return Err(...)` 的簡寫。

### 怎麼選？

- **函式庫**：用 `thiserror`，讓使用的人能分辨是哪一種錯誤。
- **應用程式**：用 `anyhow`，專心把訊息說清楚。

兩個可以一起用。專案裡的函式庫部分用 `thiserror` 定義錯誤，最外層的 `main` 用 `anyhow` 收集。

## 重點整理

- `thiserror` 用 derive 產生 `Display`、`Error`、`From`，適合函式庫。
- `anyhow` 可以裝任何錯誤，用 `context` 補充說明，適合應用程式。
