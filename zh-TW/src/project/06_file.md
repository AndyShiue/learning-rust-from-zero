# 步驟 6：存到檔案

新的需求：關掉程式之後，資料還要在。

要用什麼格式呢？我們其實已經有一個了。`Entry` 的 `Display` 印出來是 `支出 飲食 120 午餐`，而 `parse` 剛好看得懂它。所以每筆帳存成一行就好，用記事本也能打開修改。

```rust,ignore
// src/storage.rs
use crate::command::{Command, parse};
use crate::ledger::Ledger;
use std::error::Error;
use std::fmt;
use std::fs;
use std::io;
use std::path::Path;

#[derive(Debug)]
pub enum StorageError {
    Io(io::Error),
    BadLine(usize), // 第幾行看不懂
}

impl fmt::Display for StorageError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            StorageError::Io(e) => write!(f, "無法讀寫帳本：{}", e),
            StorageError::BadLine(n) => write!(f, "帳本的第 {} 行看不懂", n),
        }
    }
}

impl Error for StorageError {}

impl From<io::Error> for StorageError {
    fn from(e: io::Error) -> Self {
        StorageError::Io(e)
    }
}

pub fn to_text(ledger: &Ledger) -> String {
    ledger.entries().iter().map(|entry| format!("{}\n", entry)).collect()
}

pub fn from_text(text: &str) -> Result<Ledger, StorageError> {
    let mut ledger = Ledger::default();
    for (i, line) in text.lines().enumerate() {
        match parse(line) {
            Ok(Command::Add(entry)) => ledger.add(entry),
            _ => return Err(StorageError::BadLine(i + 1)),
        }
    }
    Ok(ledger)
}

pub fn save(path: &Path, ledger: &Ledger) -> Result<(), StorageError> {
    fs::write(path, to_text(ledger))?;
    Ok(())
}

pub fn load(path: &Path) -> Result<Ledger, StorageError> {
    match fs::read_to_string(path) {
        Ok(text) => from_text(&text),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Ledger::default()),
        Err(e) => Err(e.into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_can_be_read_back() {
        let text = "收入 薪水 1000\n支出 飲食 120 和同事 吃午餐\n";
        let ledger = from_text(text).expect("應該要看得懂");
        assert_eq!(to_text(&ledger), text);
    }

    #[test]
    fn reports_the_bad_line() {
        let result = from_text("收入 薪水 1000\n亂寫的\n");
        assert!(matches!(result, Err(StorageError::BadLine(2))));
    }
}
```

```rust,ignore
// src/lib.rs
pub mod command;
pub mod ledger;
pub mod storage;
```

```rust,ignore
// src/main.rs
use bookkeeping::command::{Command, execute, parse};
use bookkeeping::storage;
use std::error::Error;
use std::io;
use std::path::Path;

fn main() -> Result<(), Box<dyn Error>> {
    let path = Path::new("帳本.txt");
    let mut ledger = storage::load(path)?;
    println!("可以輸入：收入、支出、列表、結餘、統計、離開");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "離開" {
            break;
        }
        match parse(&line) {
            Ok(command) => {
                let changed = matches!(command, Command::Add(_));
                println!("{}", execute(&mut ledger, command));
                if changed {
                    storage::save(path, &ledger)?;
                }
            }
            Err(e) => println!("錯誤：{}", e),
        }
    }
    Ok(())
}
```

`matches!` 檢查一個值符不符合某個 pattern，回傳 `true` 或 `false`，相當於只有兩種結果的 `match`。

（`Box<dyn Error>` 可以裝下任何一種錯誤，讓 `main` 能用 `?` 處理不同的錯誤型別。第 11 章會詳細介紹。）

## 這一步的想法

**「轉換格式」和「讀寫檔案」是兩件事。** `to_text` 和 `from_text` 只處理文字，不碰硬碟，所以測試時不需要真的建立檔案。`save` 和 `load` 就只剩下短短幾行。

**檔案不存在，不一定是錯誤。** 第一次使用時本來就沒有檔案，所以當作空的帳本。但是**檔案壞掉**一定要說出來。如果假裝沒事，用空的帳本繼續，下一次存檔就會把使用者的資料全部蓋掉。

**每新增一筆就存一次。** 這樣很慢，但程式突然關掉也不會弄丟資料。對一個手動輸入的小工具來說，這個取捨很划算。（還有一個小漏洞：如果剛好在寫檔案的瞬間斷電，檔案可能只寫了一半。比較嚴謹的做法是先寫到另一個檔案，成功之後再改名。）
