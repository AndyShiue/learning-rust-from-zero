# `..` 忽略多個值

## 本集目標

一次忽略剩下的所有欄位。

## 正文

`struct` 有很多欄位，但只想看其中一個時，用 `..`：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
    speed: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 0, speed: 2 };

    match robot {
        Robot { battery: 0, .. } => println!("沒電了"),
        Robot { battery, .. } => println!("還有 {}% 的電", battery),
    }
}
```

`..` 的意思是「其他欄位我不管」。沒有寫 `..` 的話，每個欄位都得列出來，漏掉就不能編譯。

`enum` 的變體也能用。例如 `Command::Move { .. }` 表示「只要是 `Move` 就好，不管內容」。

### 用在 tuple

```rust,editable
fn main() {
    let scores = (90, 85, 78, 92, 88);

    match scores {
        (first, .., last) => println!("第一科 {}，最後一科 {}", first, last),
    }
}
```

`..` 可以放在開頭、中間或結尾，但一個 tuple 裡只能出現一次。如果寫成 `(.., x, ..)`，Rust 就不知道你要的是哪一個了。

### `_` 和 `..`

- `_`：忽略**一個**。
- `..`：忽略**剩下的全部**，不管幾個，零個也行。

## 重點整理

- `..` 忽略剩下的欄位或位置。
- 可以用在 `struct`、tuple 和 `enum` 的變體。
- 同一層只能出現一次。
