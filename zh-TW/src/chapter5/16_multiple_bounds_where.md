# 多個 `trait` bound 與 `where`

## 本集目標

同時要求好幾種能力，並讓長的約束好讀一點。

## 正文

用 `+` 連起來，就是全部都要：

```rust,editable
use std::fmt::Display;

fn repeat<T: Clone + Display>(x: &T) -> String {
    let copy = x.clone();
    format!("{} {}", x, copy)
}

fn main() {
    println!("{}", repeat(&"咚"));
}
```

### `where`

參數一多，角括號就會塞滿東西，要找很久才看得到函數的參數在哪裡：

```rust,ignore
fn describe<K: Display + Clone, V: Display + PartialEq>(key: K, a: V, b: V) -> String {
```

可以把約束搬到後面：

```rust,editable
use std::fmt::Display;

fn describe<K, V>(key: K, a: V, b: V) -> String
where
    K: Display,
    V: Display + PartialEq,
{
    if a == b {
        format!("{} 沒有變，還是 {}", key, a)
    } else {
        format!("{} 從 {} 變成 {}", key, a, b)
    }
}

fn main() {
    println!("{}", describe("溫度", 25, 30));
    println!("{}", describe("名字", "小明", "小明"));
}
```

意思完全一樣，只是先看到函數的樣子，再看條件。

`where` 還有一項角括號做不到的事：冒號左邊不只能放型別參數，也能放更複雜的型別，例如 `where (T, U): Clone`。

`impl`、`struct`、`enum`、`trait` 都可以使用 `where`。

## 重點整理

- `T: A + B` 要求同時有兩種能力。
- `where` 把約束放在簽名後面，比較好讀。
- `where` 的左邊可以是更複雜的型別。
