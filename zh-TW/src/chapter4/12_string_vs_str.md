# `String` vs `&str`

## 本集目標

分清楚兩種字串型別，知道什麼時候用哪一個。

## 正文

現在有了擁有和借用的概念，兩種字串的差別就很清楚：

| | `String` | `&str` |
|---|---|---|
| 和字串內容的關係 | **擁有**它 | **借用**它 |
| 可以修改嗎 | 可以 | 不行 |
| 離開作用域時 | 清理字串 | 什麼都不用做 |

`&str` 可以看著任何地方的字串：寫在程式碼裡的 `"你好"`，或是某個 `String` 的一部分：

```rust,editable
fn main() {
    let s = String::from("hello world");
    let word: &str = &s[0..5];
    println!("{}", word); // hello
}
```

```ignore
s ----> hello world
        ^^^^^
word ---+  從 h 開始，長度 5
```

### 參數用 `&str`

第 8 集的 `count` 收的是 `&String`，所以不能寫 `count("你好")`，因為那是 `&str`。把參數改成 `&str`，兩種都能收：

```rust,editable
fn count(text: &str) -> i32 {
    let mut n = 0;
    for _ in text.chars() {
        n += 1;
    }
    n
}

fn main() {
    let s = String::from("你好嗎");
    println!("{}", count(&s)); // 3
    println!("{}", count("你好")); // 2
}
```

傳 `&s` 進去時，Rust 會自動把 `&String` 轉成看著整個字串的 `&str`。這個轉換的原理之後會解釋，現在知道可以這樣用就好。

所以習慣是：**只需要讀字串的函數，參數寫 `&str`**。

### 什麼時候用 `String`？

需要**擁有**字串的時候：

- 存在 `struct` 裡，例如機器人的 `name`。
- 在函數裡組出新的字串，要交給外面。
- 需要修改它。

```rust,editable
fn greeting(name: &str) -> String {
    format!("你好，{}！", name)
}

fn main() {
    let message = greeting("小明");
    println!("{}", message);
}
```

收的是借來的 `&str`，交出去的是新做的 `String`。這種簽名非常常見。

## 重點整理

- `String` 擁有字串，`&str` 借用字串。
- 只讀的參數寫 `&str`，`&String` 會自動轉換。
- 要保存、修改、或交出新的字串時，用 `String`。
