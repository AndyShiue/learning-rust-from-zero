# `HashSet<T>`

## 本集目標

記錄「有哪些」，不管重複和順序。

## 正文

有時候只想知道「有沒有」。哪些人報名了？這個網址看過了嗎？用 `HashSet`：

```rust,editable
use std::collections::HashSet;

fn main() {
    let mut joined = HashSet::new();
    println!("{}", joined.insert("小明")); // true，第一次
    println!("{}", joined.insert("小華")); // true
    println!("{}", joined.insert("小明")); // false，已經有了

    println!("{}", joined.contains("小華")); // true
    println!("{}", joined.len()); // 2
}
```

重複的東西只會留一份，`insert` 會告訴你是不是新加入的。

它其實就是**只有 key 的 `HashMap`**，所以特性也一樣：查詢很快、順序不固定、元素要有 `Hash` 和 `Eq`。

### 去掉重複

收集成 `HashSet`，重複的自然就不見了：

```rust,editable
use std::collections::HashSet;

fn main() {
    let nums = vec![1, 2, 2, 3, 1];
    let unique: HashSet<i32> = nums.into_iter().collect();
    println!("{} 種數字", unique.len()); // 3
}
```

### 比較兩群東西

```rust,editable
use std::collections::HashSet;

fn main() {
    let math: HashSet<&str> = ["小明", "小華", "小美"].into_iter().collect();
    let art: HashSet<&str> = ["小華", "小美", "小安"].into_iter().collect();

    println!("兩邊都有：{:?}", math.intersection(&art));
    println!("任何一邊有：{:?}", math.union(&art));
    println!("只有數學有：{:?}", math.difference(&art));
    println!("只在其中一邊：{:?}", math.symmetric_difference(&art));
}
```

這四個依序叫做交集、聯集、差集、對稱差。它們回傳迭代器，需要新的集合時，可以接 `.copied().collect()`。

也能用符號寫：`&math & &art`、`&math | &art`、`&math - &art`、`&math ^ &art`，會直接給你新的 `HashSet`。

另外，`is_subset` 檢查是不是全部包含在另一個裡面，`is_superset` 剛好反過來，`is_disjoint` 檢查是不是完全沒有重疊。

## 重點整理

- `HashSet<T>` 存不重複的元素，查詢很快，順序不固定。
- `insert` 回傳是不是新的，`contains` 檢查有沒有。
- 可以做交集、聯集、差集，適合比較兩群東西。
