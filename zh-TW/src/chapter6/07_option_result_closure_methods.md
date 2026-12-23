# `Option` / `Result` 的閉包方法

## 本集目標

用閉包處理「可能沒有」的值。

## 正文

有了閉包，很多 `match` 都可以換成一個方法。

### `map`：有的話，加工一下

```rust,editable
fn main() {
    let price: Option<i32> = Some(100);
    let nothing: Option<i32> = None;

    println!("{:?}", price.map(|p| p * 2));   // Some(200)
    println!("{:?}", nothing.map(|p| p * 2)); // None
}
```

`map` 只碰裡面的值，沒有值就什麼都不做。`Result` 也有，只加工 `Ok`，`Err` 會原封不動。

### `and_then`：有的話，再試下一件可能失敗的事

如果加工的步驟本身也會回傳 `Option`，用 `map` 會變成 `Option<Option<T>>`。`and_then` 不會多包一層：

```rust,editable
fn find_user(id: i32) -> Option<String> {
    if id == 1 { Some(String::from("小明")) } else { None }
}

fn find_phone(name: String) -> Option<String> {
    if name == "小明" { Some(String::from("0912-345-678")) } else { None }
}

fn main() {
    println!("{:?}", find_user(1).and_then(|name| find_phone(name)));
    println!("{:?}", find_user(2).and_then(find_phone)); // 直接傳函數也行
}
```

任何一步是 `None`，後面就都不做了。它等於先 `map`，再用第 5 章第 9 集的 `flatten` 壓平一層。

`Result` 也有 `and_then`，用法相同，遇到 `Err` 就停下來。

### `unwrap_or_else`：沒有的話，現算一個

`unwrap_or(值)` 的預設值，不管用不用得到都會先準備好。如果準備它很花時間，就改用閉包，**真的需要時才執行**：

```rust,editable
fn main() {
    let name: Option<String> = None;
    let name = name.unwrap_or_else(|| {
        println!("產生預設名稱……");
        String::from("訪客")
    });
    println!("{}", name);
}
```

很多方法都有這種成對的命名，名字結尾是 `_else` 的，就是收閉包的版本。`Result` 也有 `unwrap_or_else`，閉包會收到那個錯誤：`result.unwrap_or_else(|e| ...)`。

### `filter`：不符合的話，當作沒有

```rust,editable
fn main() {
    println!("{:?}", Some(5).filter(|n| *n > 0));  // Some(5)
    println!("{:?}", Some(-5).filter(|n| *n > 0)); // None
}
```

### `Result` 專用：`map_err`

`map` 加工 `Ok`，`map_err` 加工 `Err`。常用來把錯誤換成自己要的型別，再用 `?` 傳出去：

```rust,editable
fn parse_age(text: &str) -> Result<i32, String> {
    let age = text
        .parse::<i32>()
        .map_err(|_| format!("「{}」不是數字", text))?;
    Ok(age)
}

fn main() {
    println!("{:?}", parse_age("20"));
    println!("{:?}", parse_age("二十"));
}
```

和第 5 章第 11 集的 `parse_number` 比一比，那個 `match` 現在只剩一行。

### `Option` 和 `Result` 互相轉換

- `option.ok_or(錯誤)`：把 `None` 變成 `Err(錯誤)`。
- `result.ok()`：把 `Err` 變成 `None`，丟掉原因。

### 要用 `match` 還是方法？

步驟簡單、一路往下的，用方法很順。兩種情況都有不少事要做，或閉包變得很長時，`match` 比較好讀。

## 重點整理

- `map` 加工裡面的值，`and_then` 接上另一個可能失敗的步驟。
- `unwrap_or_else` 需要時才計算預設值，`filter` 去掉不符合條件的值。
- `map_err` 加工錯誤，常和 `?` 一起用。
- `ok_or` 和 `ok` 在 `Option`、`Result` 之間轉換。
