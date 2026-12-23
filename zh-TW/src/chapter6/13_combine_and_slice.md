# 組合與截取

## 本集目標

把迭代器接起來、配對，或只拿一部分。

## 正文

這一集的方法都是「拿一個迭代器，給你另一個迭代器」，所以可以一個接一個。

### 加上編號：`enumerate`

```rust,editable
fn main() {
    let names = vec!["小明", "小華"];
    for (i, name) in names.iter().enumerate() {
        println!("{}. {}", i + 1, name);
    }
}
```

每次給 `(索引, 元素)`，從 0 開始。需要索引時用它，就不必寫 `for i in 0..names.len()`。

### 兩兩配對：`zip`

```rust,editable
fn main() {
    let names = ["小明", "小華", "小美"];
    let scores = [85, 92];
    for (name, score) in names.iter().zip(scores.iter()) {
        println!("{}：{}", name, score);
    }
}
```

像拉鍊一樣左右配在一起。其中一邊用完就停，所以小美不會出現。

### 接在後面：`chain`

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=3).chain(10..=12).collect();
    println!("{:?}", v); // [1, 2, 3, 10, 11, 12]
}
```

### 只拿一部分：`take`、`skip`、`step_by`

```rust,editable
fn main() {
    let a: Vec<i32> = (1..=10).take(3).collect();         // 前 3 個
    let b: Vec<i32> = (1..=10).skip(7).collect();         // 跳過 7 個
    let c: Vec<i32> = (1..=10).step_by(3).collect();      // 每 3 個拿 1 個
    let d: Vec<i32> = (1..=10).skip(2).take(4).collect(); // 組合使用
    println!("{:?}\n{:?}\n{:?}\n{:?}", a, b, c, d);
}
```

### 攤平：`flatten`

```rust,editable
fn main() {
    let rows = vec![vec![1, 2], vec![], vec![3]];
    let all: Vec<i32> = rows.into_iter().flatten().collect();
    println!("{:?}", all); // [1, 2, 3]

    let maybe = vec![Some(1), None, Some(3)];
    let found: Vec<i32> = maybe.into_iter().flatten().collect();
    println!("{:?}", found); // [1, 3]
}
```

一串集合攤成一串元素。`Option` 也可以攤平：`Some(x)` 當成有一個元素，`None` 當成空的，結果就是把 `None` 去掉。

## 重點整理

- `enumerate` 加上索引，`zip` 兩兩配對，`chain` 前後相接。
- `take` 取前幾個，`skip` 跳過前幾個，`step_by` 間隔著拿。
- `flatten` 把一層巢狀攤平，也能用來去掉 `None`。
