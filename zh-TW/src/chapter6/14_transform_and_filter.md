# 轉換與過濾

## 本集目標

用 `map` 和 `filter` 處理每個元素。

## 正文

這是最常用的兩個方法：

- `map`：每個元素都**變成**別的東西，數量不變。
- `filter`：只**留下**符合條件的，內容不變。

```rust,editable
struct Student {
    name: String,
    score: i32,
}

fn main() {
    let students = vec![
        Student { name: String::from("小明"), score: 85 },
        Student { name: String::from("小華"), score: 52 },
        Student { name: String::from("小美"), score: 91 },
    ];

    let passed: Vec<String> = students
        .iter()
        .filter(|s| s.score >= 60)
        .map(|s| format!("{}（{} 分）", s.name, s.score))
        .collect();

    println!("{:?}", passed);
}
```

由上往下讀：從學生開始，留下及格的，變成文字，收集起來。每一行只做一件事，和原本的需求幾乎是同一句話。

### 惱人的 `&&`

```rust,editable
fn main() {
    let nums = vec![1, -2, 3];
    let positive: Vec<&i32> = nums.iter().filter(|n| **n > 0).collect();
    println!("{:?}", positive);
}
```

為什麼要兩個 `*`？`iter()` 給的是 `&i32`，`filter` 又只借給閉包看，所以閉包拿到 `&&i32`。（呼叫方法或取欄位時，Rust 會自動處理，所以前面的 `s.score` 不用寫。）

如果元素是 `Copy`，先用 `copied()` 變成值，就清爽多了：

```rust,editable
fn main() {
    let nums = vec![1, -2, 3];
    let positive: Vec<i32> = nums.iter().copied().filter(|n| *n > 0).collect();
    println!("{:?}", positive);
}
```

`copied()` 把 `&T` 複製成 `T`；不是 `Copy` 的型別用 `cloned()`，會對每個元素呼叫 `clone`。

### 邊過濾邊轉換：`filter_map`

閉包回傳 `Option`，`Some` 留下，`None` 丟掉：

```rust,editable
fn main() {
    let texts = ["10", "abc", "20"];
    let nums: Vec<i32> = texts.iter().filter_map(|t| t.parse().ok()).collect();
    println!("{:?}", nums); // [10, 20]
}
```

### 一個變很多個：`flat_map`

等於 `map` 之後再 `flatten`：

```rust,editable
fn main() {
    let words = ["你好", "世界"];
    let chars: Vec<char> = words.iter().flat_map(|w| w.chars()).collect();
    println!("{:?}", chars); // ['你', '好', '世', '界']
}
```

它和 `Option` 的 `and_then` 是同一個概念：加工之後多了一層，就順手壓平。

### 倒過來：`rev`

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=5).rev().collect();
    println!("{:?}", v); // [5, 4, 3, 2, 1]
}
```

只有能從尾巴拿東西的迭代器才能倒過來。這個能力叫做 `DoubleEndedIterator`，範圍、`Vec`、切片都有；`from_fn` 做出來的沒有，因為不知道終點在哪裡。

## 重點整理

- `map` 轉換每個元素，`filter` 留下符合條件的。
- `copied()`、`cloned()` 把 `&T` 變成 `T`，可以減少 `&&`。
- `filter_map` 同時過濾和轉換，`flat_map` 轉換後攤平。
- `rev` 反過來走。
