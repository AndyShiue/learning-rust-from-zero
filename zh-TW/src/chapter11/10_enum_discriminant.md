# `enum` discriminant

## 本集目標

了解變體背後的編號。

## 正文

`enum` 在記憶體裡，要記錄現在是哪一個變體（variant）。它用的是一個整數，叫做 **discriminant**。

沒有帶資料的 `enum`，可以用 `as` 看到它：

```rust,editable
enum Direction {
    North, // 0
    East,  // 1
    South, // 2
    West,  // 3
}

fn main() {
    println!("{}", Direction::South as i32); // 2
}
```

預設從 0 開始，一個一個加 1。

### 自己指定

```rust,editable
enum HttpStatus {
    Ok = 200,
    NotFound = 404,
    ServerError = 500,
}

enum Level {
    Low = 10,
    Middle, // 11，前一個加 1
    High,   // 12
}

fn main() {
    println!("{}", HttpStatus::NotFound as i32);
    println!("{}", Level::High as i32);
}
```

當數字本身有意義，例如要寫進檔案，或和其他程式約定好的編號，就適合自己指定。這樣調整變體的順序時，編號也不會變。

### 指定用什麼型別存

```rust,editable
#[repr(u8)]
enum Color {
    Red = 1,
    Green = 2,
}

fn main() {
    println!("{} {}", Color::Red as u8, Color::Green as u8);
}
```

`#[repr(u8)]` 規定用 `u8` 存。平常交給編譯器決定就好，和其他語言溝通時才需要。

### 從數字轉回來

沒有辦法直接用 `as` 轉回 `enum`，因為 `5` 可能根本不是任何一個變體。上一集的 `TryFrom` 正好適合：

```rust,editable
#[derive(Debug)]
enum Color {
    Red = 1,
    Green = 2,
}

impl TryFrom<u8> for Color {
    type Error = String;

    fn try_from(n: u8) -> Result<Self, String> {
        match n {
            1 => Ok(Color::Red),
            2 => Ok(Color::Green),
            _ => Err(format!("沒有編號 {} 的顏色", n)),
        }
    }
}

fn main() {
    println!("{:?} {:?}", Color::try_from(2), Color::try_from(9));
}
```

帶資料的 `enum` 也有 discriminant，但不能用 `as` 取得。需要知道是哪一個，用 `match` 就好。

## 重點整理

- 每個變體都有一個整數編號，預設從 0 開始。
- 沒有帶資料的 `enum` 可以用 `as` 取得編號，也可以用 `=` 指定。
- 從數字轉回 `enum`，用 `TryFrom` 自己處理。
