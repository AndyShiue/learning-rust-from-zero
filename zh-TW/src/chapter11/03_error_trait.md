# `Error` `trait`

## 本集目標

用一致的方式處理各種不同的錯誤。

## 正文

一個函數裡可能會有很多種錯誤：讀檔案是 `io::Error`，轉數字是 `ParseIntError`。回傳型別該怎麼寫？

### 最省事：`Box<dyn Error>`

標準庫有一個 `trait` 叫 `std::error::Error`，幾乎所有的錯誤型別都有它。所以可以用第 1 集的 `dyn`：

```rust,editable
use std::error::Error;
use std::fs;

fn read_number(path: &str) -> Result<i32, Box<dyn Error>> {
    let text = fs::read_to_string(path)?; // io::Error
    let n = text.trim().parse()?;         // ParseIntError
    if n < 0 {
        return Err("數字不能是負的".into()); // 直接用文字
    }
    Ok(n)
}

fn main() {
    match read_number("number.txt") {
        Ok(n) => println!("讀到 {}", n),
        Err(e) => println!("失敗：{}", e),
    }
}
```

`?` 會自動呼叫 `From` 轉換，而標準庫已經準備好從任何 `Error` 到 `Box<dyn Error>` 的轉換，連 `&str` 和 `String` 也可以。所以什麼錯誤都能直接用 `?`。

`main` 也可以回傳 `Result<(), Box<dyn Error>>`，寫小工具時非常方便。

缺點是呼叫的人只知道「有錯」，很難依照種類分別處理。真的需要的話，可以猜猜看是不是某種型別：

```rust,ignore
if let Some(io_error) = e.downcast_ref::<std::io::Error>() {
    // 是 io::Error
}
```

它只會檢查最外面這一層。如果 `io::Error` 被包在另一個錯誤裡，就不會被找到。

### 自己定義錯誤型別

如果希望呼叫的人能依照種類處理，就用 `enum`。第 5 章第 19 集做過一次，現在把它變成正式的 `Error`：

```rust,editable
use std::error::Error;
use std::fmt;
use std::fs;
use std::num::ParseIntError;

#[derive(Debug)]
enum ConfigError {
    Read(std::io::Error),
    Parse(ParseIntError),
    TooSmall(i32),
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ConfigError::Read(_) => write!(f, "無法讀取設定檔"),
            ConfigError::Parse(_) => write!(f, "設定的值不是數字"),
            ConfigError::TooSmall(n) => write!(f, "設定的值太小：{}", n),
        }
    }
}

impl Error for ConfigError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            ConfigError::Read(e) => Some(e),
            ConfigError::Parse(e) => Some(e),
            ConfigError::TooSmall(_) => None,
        }
    }
}

impl From<std::io::Error> for ConfigError {
    fn from(e: std::io::Error) -> Self {
        ConfigError::Read(e)
    }
}

impl From<ParseIntError> for ConfigError {
    fn from(e: ParseIntError) -> Self {
        ConfigError::Parse(e)
    }
}

fn load(path: &str) -> Result<i32, ConfigError> {
    let n = fs::read_to_string(path)?.trim().parse()?;
    if n < 10 {
        return Err(ConfigError::TooSmall(n));
    }
    Ok(n)
}

fn main() {
    if let Err(e) = load("config.txt") {
        println!("錯誤：{}", e);
        if let Some(cause) = e.source() {
            println!("原因：{}", cause);
        }
    }
}
```

`Display` 和 `Debug` 是 `Error` 的 supertrait（第 5 章第 21 集）：要先有這兩個，才能有 `Error`。它自己的方法都有預設實作，所以最簡單的寫法只要 `impl Error for ConfigError {}`。

`source` 是「造成這個錯誤的錯誤」。上層的訊息說「無法讀取設定檔」，`source` 說「檔案不存在」，一層一層往下就能找到根本的原因。

### 怎麼選？

- 寫應用程式，錯誤只是要印出來給人看：`Box<dyn Error>`。
- 寫函式庫，別人可能要依照種類處理：自己定義 `enum`。

如果錯誤要在執行緒之間傳遞，會看到 `Box<dyn Error + Send + Sync>`，也就是再加上那兩個條件。

自己定義要寫的東西很多。第 15 集會介紹兩個可以省掉大部分工作的 `crate`。

## 重點整理

- `Error` 是所有錯誤型別的共同 `trait`，需要先有 `Display` 和 `Debug`。
- `Box<dyn Error>` 可以裝任何錯誤，搭配 `?` 很方便。
- 用 `enum` 定義的錯誤，可以讓別人分別處理；用 `source` 指出原因。
