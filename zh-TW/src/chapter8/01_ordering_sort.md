# `Ordering` 與排序

## 本集目標

用各種標準替資料排序。

## 正文

### 比較的結果：`Ordering`

比較兩個值，結果有三種。標準庫用一個 `enum` 來表示：

```rust,editable
use std::cmp::Ordering;

fn main() {
    match 3.cmp(&5) {
        Ordering::Less => println!("比較小"),
        Ordering::Equal => println!("一樣"),
        Ordering::Greater => println!("比較大"),
    }
}
```

`cmp` 是 `Ord` 的方法，第 5 章第 22 集提過，有 `Ord` 的型別任兩個值都能排出先後。用 `match` 處理 `cmp` 的結果，就不會漏掉「一樣」的情況。

### 排序

```rust,editable
#[derive(Debug, Clone)]
struct Student {
    name: String,
    score: i32,
}

fn main() {
    let mut nums = vec![3, 1, 2];
    nums.sort(); // 由小到大
    println!("{:?}", nums);

    let mut students = vec![
        Student { name: String::from("小明"), score: 85 },
        Student { name: String::from("小華"), score: 92 },
        Student { name: String::from("小美"), score: 85 },
    ];

    students.sort_by_key(|s| s.score); // 依照分數
    println!("{:?}", students);

    students.sort_by(|a, b| b.score.cmp(&a.score)); // 自己決定怎麼比
    println!("{:?}", students);
}
```

- `sort()`：元素本身有 `Ord` 就能用。
- `sort_by_key(閉包)`：閉包說明「要看哪個東西」。
- `sort_by(閉包)`：閉包拿到兩個元素，回傳 `Ordering`。把 `a` 和 `b` 反過來比，就會由大到小。

這三種都會保持「一樣」的元素原本的先後，所以小明永遠在小美前面。

### 反過來排：`Reverse`

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut nums = vec![3, 1, 2];
    nums.sort_by_key(|n| Reverse(*n));
    println!("{:?}", nums); // [3, 2, 1]
}
```

`Reverse` 是一個 newtype，它的 `cmp` 故意把兩邊對調：

```rust,ignore
struct Reverse<T>(T);

impl<T: Ord> Ord for Reverse<T> {
    fn cmp(&self, other: &Self) -> Ordering {
        other.0.cmp(&self.0) // 對調
    }
}
```

`sort_by_key` 什麼都不知道，照樣由小到大排，結果就反過來了。這是用型別改變行為的好例子。

### 先比這個，一樣再比那個

用 tuple 當作 key，會先比第一個，相同才比第二個：

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut v = vec![("小明", 85), ("小華", 92), ("小安", 85)];
    v.sort_by_key(|(name, score)| (Reverse(*score), *name)); // 分數高的在前，同分看名字
    println!("{:?}", v);
}
```

### 浮點數

`f64` 沒有 `Ord`，因為 NaN 沒辦法比。可以改用 `total_cmp`，它硬是替 NaN 也安排了一個位置：

```rust,editable
fn main() {
    let mut v: Vec<f64> = vec![2.5, 1.0, 3.7];
    v.sort_by(|a, b| a.total_cmp(b));
    println!("{:?}", v);
}
```

另一個方法 `partial_cmp` 會回傳 `Option<Ordering>`，遇到 NaN 就是 `None`。

### 兩個裡面選一個

`std::cmp::max(a, b)` 和 `min(a, b)` 會選出比較大或比較小的，也可以寫成 `a.max(b)`。`f64` 也有自己的 `max` 和 `min` 方法。迭代器還有 `max_by_key`、`min_by_key`，用法和 `sort_by_key` 相同；`max_by`、`min_by` 則和 `sort_by` 相同，所以一串 `f64` 的最大值，可以寫成 `v.iter().max_by(|a, b| a.total_cmp(b))`。

## 重點整理

- `cmp` 回傳 `Ordering`：`Less`、`Equal`、`Greater`。
- `sort`、`sort_by_key`、`sort_by`，由簡單到靈活。
- `Reverse` 讓順序反過來，tuple 可以當作多重條件。
- 浮點數排序用 `total_cmp`。
