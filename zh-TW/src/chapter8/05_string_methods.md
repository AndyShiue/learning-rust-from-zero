# 字串方法

## 本集目標

認識處理字串的常用方法。

## 正文

這些方法 `&str` 都有，所以 `String` 也能用。

### 檢查與尋找

```rust,editable
fn main() {
    let s = "report-2026.txt";
    println!("{}", s.contains("2026"));       // true
    println!("{}", s.starts_with("report"));  // true
    println!("{}", s.ends_with(".txt"));      // true
    println!("{:?}", s.find('-'));            // Some(6)
    println!("{:?}", s.strip_suffix(".txt")); // Some("report-2026")
}
```

`find` 回傳的是第幾個 byte，可以拿來切片。`strip_suffix` 和 `strip_prefix` 會去掉結尾或開頭，不符合就回傳 `None`。

### 切開

```rust,editable
fn main() {
    let line = "小明,85,台北";
    let parts: Vec<&str> = line.split(',').collect();
    println!("{:?}", parts);

    let words: Vec<&str> = "  今天   天氣 很好 ".split_whitespace().collect();
    println!("{:?}", words);

    if let Some((key, value)) = "volume=80".split_once('=') {
        println!("{} 是 {}", key, value);
    }

    for line in "第一行\n第二行".lines() {
        println!("> {}", line);
    }
}
```

- `split(分隔)`：切成很多段，回傳迭代器。
- `split_whitespace()`：用空白切，連續的空白當成一個。
- `split_once(分隔)`：只切一刀，得到前後兩段，很適合 `key=value` 這種格式。
- `lines()`：一行一行。

切出來的都是 `&str`，只是看著原本字串的不同部分，沒有複製任何內容。

### 整理與替換

```rust,editable
fn main() {
    println!("[{}]", "  你好  ".trim()); // [你好]
    println!("{}", "Hello".to_uppercase()); // HELLO
    println!("{}", "Hello".to_lowercase()); // hello
    println!("{}", "1-2-3".replace('-', "/")); // 1/2/3
    println!("{}", "ha".repeat(3)); // hahaha
    println!("{}", vec!["a", "b"].join("+")); // a+b
}
```

`trim` 回傳 `&str`，因為只是看中間那一段。只想整理其中一邊的話，有 `trim_start` 和 `trim_end`。其他幾個會產生新的 `String`，原本的字串不會改變。

### 長度的陷阱

```rust,editable
fn main() {
    let s = "Rust 語言";
    println!("{}", s.len());           // 11，bytes 的數量
    println!("{}", s.chars().count()); // 7，字元的數量

    for (i, c) in s.char_indices() {
        println!("第 {} 個 byte 開始是 {}", i, c);
    }
}
```

第 2 章第 15 集說過，英文字母佔 1 個 byte，中文字通常佔 3 個，表情符號佔更多。這種把文字存成 bytes 的規則，叫做 **UTF-8**。`len()` 算的是 bytes，要算有幾個字，用 `chars().count()`。真的想一個一個看 byte，也有 `bytes()`。

這也是為什麼不能寫 `s[0]` 拿第一個字。Rust 不確定你要的是第一個 byte，還是第一個字，所以要你講清楚。用 `s.chars().next()` 可以拿到第一個字，回傳 `Option<char>`。

### 組合起來

```rust,editable
fn parse_line(line: &str) -> Option<(String, i32)> {
    let (name, score) = line.split_once(',')?;
    let score = score.trim().parse().ok()?;
    Some((name.trim().to_string(), score))
}

fn main() {
    println!("{:?}", parse_line("小明, 85"));
    println!("{:?}", parse_line("小華"));
}
```

短短三行，處理了切開、去空白、轉數字，以及兩種可能的失敗。看得懂這個函數，前面學的東西就融會貫通了。

## 重點整理

- 檢查：`contains`、`starts_with`、`find`、`strip_prefix`。
- 切開：`split`、`split_whitespace`、`split_once`、`lines`，都不會複製字串。
- 整理：`trim`、`replace`、`to_uppercase`、`join`。
- `len()` 是 bytes 數，字數要用 `chars().count()`。
