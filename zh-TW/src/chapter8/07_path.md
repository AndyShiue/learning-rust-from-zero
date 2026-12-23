# `std::path`

## 本集目標

用正確的方式處理檔案的位置。

## 正文

檔案的位置叫做**路徑**。它看起來就是一個字串，但不同系統的寫法不一樣：Windows 用 `\` 分隔，macOS 和 Linux 用 `/`。自己拿字串拼來拼去，很容易出錯。

標準庫有專門的型別：

| 擁有 | 借用 |
|---|---|
| `String` | `&str` |
| `Vec<T>` | `&[T]` |
| `PathBuf` | `&Path` |

又是同一種關係。`Path` 和 `str` 一樣，總是以參考的形式出現。

```rust,editable
use std::path::{Path, PathBuf};

fn main() {
    let mut p = PathBuf::from("photos");
    p.push("2026");
    p.push("cat.jpg");
    println!("{}", p.display());

    let q = Path::new("photos").join("dog.png");
    println!("{}", q.display());
}
```

- `push`：在後面加一層，直接修改 `PathBuf`。
- `join`：產生一個新的 `PathBuf`，原本的不變。

它們會自動加上目前系統的分隔符號，所以在 Windows 上會看到 `\`。

印出來要用 `.display()`，因為有些系統的檔名不一定是正確的文字，沒辦法保證能完整顯示。

### 拆開路徑

```rust,editable
use std::path::Path;

fn main() {
    let p = Path::new("photos/2026/cat.jpg");
    println!("{:?}", p.file_name()); // Some("cat.jpg")
    println!("{:?}", p.file_stem()); // Some("cat")
    println!("{:?}", p.extension()); // Some("jpg")
    println!("{:?}", p.parent());    // Some("photos/2026")
}
```

全部都是 `Option`，因為不一定有副檔名，也不一定有上一層。

得到的檔名型別是 `&OsStr`，也就是「作業系統的字串」。需要 `&str` 時，呼叫 `.to_str()`，它會回傳 `Option`，因為作業系統的檔名不一定是正常的文字。只是要印給人看的話，可以用 `.to_string_lossy()`，看不懂的部分會換成 `�`。

### 路徑不代表檔案存在

建立 `Path` 只是寫下一個位置，不會去看硬碟。要確認的話，用 `p.exists()`、`p.is_file()`、`p.is_dir()`。

## 重點整理

- `PathBuf` 擁有路徑，`&Path` 借用路徑。
- `push` 和 `join` 會用正確的符號接起路徑。
- `file_name`、`extension`、`parent` 拆開路徑，回傳 `Option`。
- 用 `.display()` 印出來，用 `exists()` 檢查是否存在。
