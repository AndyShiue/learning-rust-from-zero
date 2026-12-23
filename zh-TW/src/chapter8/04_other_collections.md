# 其他集合簡介

## 本集目標

認識 `BTreeMap`、`BTreeSet` 和 `VecDeque`。

## 正文

### 有順序的 `BTreeMap`

用法和 `HashMap` 幾乎相同，差別是 key 永遠**由小到大**排好：

```rust,editable
use std::collections::BTreeMap;

fn main() {
    let mut events = BTreeMap::new();
    events.insert(1945, "戰爭結束");
    events.insert(2015, "Rust 1.0 推出");
    events.insert(1969, "登陸月球");

    for (year, event) in &events {
        println!("{} 年：{}", year, event); // 照年份順序
    }

    println!("{:?}", events.first_key_value()); // 最早的
    for (year, event) in events.range(1960..2000) {
        println!("1960 到 1999 年之間：{} {}", year, event);
    }
}
```

`range` 可以直接找出一段範圍，這是 `HashMap` 做不到的。

因為要排順序，key 需要的是 `Ord`，而不是 `Hash`。查詢會比 `HashMap` 慢一點，但仍然很快。

`BTreeSet` 就是只有 key 的 `BTreeMap`，也就是有順序的 `HashSet`。

### 兩端都快的 `VecDeque`

`Vec` 在尾巴加東西、拿東西都很快。但如果拿走**第一個**，後面全部都要往前搬一格，資料多的時候就很慢。

排隊時，正好是從後面加入、從前面離開。這時候用 `VecDeque`：

```rust,editable
use std::collections::VecDeque;

fn main() {
    let mut line = VecDeque::new();
    line.push_back("小明");
    line.push_back("小華");
    line.push_front("插隊的人");

    while let Some(person) = line.pop_front() {
        println!("服務{}", person);
    }
}
```

有 `push_back`、`push_front`、`pop_back`、`pop_front`，兩端都一樣快，也可以用索引。

### 該用哪一個？

| 需求 | 選擇 |
|---|---|
| 一串資料，用位置存取 | `Vec` |
| 兩端都要加入或拿走 | `VecDeque` |
| 用 key 查，不在乎順序 | `HashMap` |
| 用 key 查，而且要照順序或找範圍 | `BTreeMap` |
| 只記錄有沒有 | `HashSet`、`BTreeSet` |

不確定的時候，先用 `Vec` 和 `HashMap`，這兩個可以應付絕大部分的情況。

## 重點整理

- `BTreeMap`、`BTreeSet` 會保持順序，key 需要 `Ord`。
- `VecDeque` 兩端加入和拿走都很快，適合排隊。
- 預設先考慮 `Vec` 和 `HashMap`。
