# 步驟 7：把儲存的方式換掉

`main` 又變胖了。「有修改才存檔」這條規則放在 `main` 裡，沒有辦法測試。而且我們也很想測試「**存檔失敗**的時候會怎麼樣」，但總不能真的把硬碟弄壞。

解決的方法是，不要直接依賴「檔案」，而是依賴「**一個可以儲存的東西**」：

```rust,ignore
// src/storage.rs
use crate::command::{Command, parse};
use crate::ledger::Ledger;
use std::error::Error;
use std::fmt;
use std::fs;
use std::io;
use std::path::PathBuf;

pub trait Storage {
    fn load(&self) -> Result<Ledger, StorageError>;
    fn save(&mut self, ledger: &Ledger) -> Result<(), StorageError>;
}

pub struct FileStorage {
    path: PathBuf,
}

impl FileStorage {
    pub fn new(path: impl Into<PathBuf>) -> Self {
        Self { path: path.into() }
    }
}

impl Storage for FileStorage {
    fn load(&self) -> Result<Ledger, StorageError> {
        match fs::read_to_string(&self.path) {
            Ok(text) => from_text(&text),
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(Ledger::default()),
            Err(e) => Err(e.into()),
        }
    }

    fn save(&mut self, ledger: &Ledger) -> Result<(), StorageError> {
        fs::write(&self.path, to_text(ledger))?;
        Ok(())
    }
}

#[derive(Debug)]
pub enum StorageError {
    Io(io::Error),
    BadLine(usize),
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

有了 `Storage`，就能把規則從 `main` 搬到一個新的型別 `App`：

```rust,ignore
// src/app.rs
use crate::command::{Command, ParseError, execute, parse};
use crate::ledger::Ledger;
use crate::storage::{Storage, StorageError};
use std::error::Error;
use std::fmt;

pub struct App<S> {
    ledger: Ledger,
    storage: S,
}

impl<S: Storage> App<S> {
    pub fn open(storage: S) -> Result<Self, StorageError> {
        let ledger = storage.load()?;
        Ok(Self { ledger, storage })
    }

    // 收下一行文字，回傳要給使用者看的文字
    pub fn handle(&mut self, line: &str) -> Result<String, AppError> {
        let command = parse(line)?;
        let changed = matches!(command, Command::Add(_));
        let reply = execute(&mut self.ledger, command);
        if changed {
            self.storage.save(&self.ledger)?;
        }
        Ok(reply)
    }
}

#[derive(Debug)]
pub enum AppError {
    Parse(ParseError),
    Storage(StorageError),
}

impl fmt::Display for AppError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            AppError::Parse(e) => write!(f, "{}", e),
            AppError::Storage(e) => write!(f, "{}", e),
        }
    }
}

impl Error for AppError {}

impl From<ParseError> for AppError {
    fn from(e: ParseError) -> Self {
        AppError::Parse(e)
    }
}

impl From<StorageError> for AppError {
    fn from(e: StorageError) -> Self {
        AppError::Storage(e)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io;

    // 只存在記憶體裡，並記住存了幾次
    #[derive(Default)]
    struct FakeStorage {
        saves: usize,
        broken: bool,
    }

    impl Storage for FakeStorage {
        fn load(&self) -> Result<Ledger, StorageError> {
            Ok(Ledger::default())
        }

        fn save(&mut self, _ledger: &Ledger) -> Result<(), StorageError> {
            if self.broken {
                return Err(io::Error::other("硬碟滿了").into());
            }
            self.saves += 1;
            Ok(())
        }
    }

    #[test]
    fn saves_only_when_something_changed() {
        let mut app = App::open(FakeStorage::default()).expect("打不開");
        app.handle("支出 飲食 120").expect("應該要成功");
        app.handle("結餘").expect("應該要成功");
        assert_eq!(app.storage.saves, 1);
    }

    #[test]
    fn tells_the_user_when_saving_fails() {
        let storage = FakeStorage { saves: 0, broken: true };
        let mut app = App::open(storage).expect("打不開");
        let result = app.handle("支出 飲食 120");
        assert!(matches!(result, Err(AppError::Storage(_))));
    }
}
```

```rust,ignore
// src/lib.rs
pub mod app;
pub mod command;
pub mod ledger;
pub mod storage;
```

```rust,ignore
// src/main.rs
use bookkeeping::app::App;
use bookkeeping::storage::FileStorage;
use std::error::Error;
use std::io;

fn main() -> Result<(), Box<dyn Error>> {
    let mut app = App::open(FileStorage::new("帳本.txt"))?;
    println!("可以輸入：收入、支出、列表、結餘、統計、離開");

    for line in io::stdin().lines() {
        let line = line?;
        if line.trim() == "離開" {
            break;
        }
        match app.handle(&line) {
            Ok(reply) => println!("{}", reply),
            Err(e) => println!("錯誤：{}", e),
        }
    }
    Ok(())
}
```

## 這一步的想法

**依賴「能做什麼」，而不是「它是什麼」。** `App` 只要求 `S: Storage`。正式執行時給它檔案，測試時給它一個假的。以後想改用資料庫，只要再寫一個 `impl Storage`，`App` 完全不用動。

**什麼時候才需要 `trait`？** 不是每個地方都要先準備好 `trait`。步驟 6 直接使用檔案，也沒有什麼不對。等到真的有**第二種**實作出現，這裡就是測試用的假儲存，才值得多加這一層。

**還有一個沒解決的問題。** 如果存檔失敗，使用者會看到錯誤，但那筆帳其實已經加進記憶體裡的帳本了。想想看，你會怎麼處理？可以在失敗時把它拿掉，也可以先存檔再加入。每種做法都有代價，這就是設計時要做的決定。
