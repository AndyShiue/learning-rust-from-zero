# `for` 迴圈解構

## 本集目標

走訪的時候順便把每個元素拆開。

## 正文

`for` 和 `in` 中間的位置，也是一個 pattern：

```rust,editable
fn main() {
    let students = [("小明", 85), ("小華", 92), ("小美", 78)];

    for (name, score) in students {
        println!("{}：{} 分", name, score);
    }
}
```

每一輪拿出一個 tuple，馬上拆成 `name` 和 `score`。效果就像在大括號的第一行寫了 `let (name, score) = 元素;`。

`struct` 也可以：

```rust,editable
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let path = [
        Point { x: 0, y: 0 },
        Point { x: 1, y: 2 },
        Point { x: 3, y: 4 },
    ];

    for Point { x, y } in path {
        println!("經過 ({}, {})", x, y);
    }
}
```

以後走訪各種資料時，會很常看到 `for (a, b) in ...` 這種形狀。

## 重點整理

- `for` 的變數位置可以寫 pattern，每一輪都會把元素拆開。
- 最常見的是 `for (a, b) in ...`。
