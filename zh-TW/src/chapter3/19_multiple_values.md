# 多個值 `|`

## 本集目標

讓好幾種情況走同一個分支。

## 正文

```rust,editable
fn main() {
    let month = 2;

    let days = match month {
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    };

    println!("{} 月有 {} 天", month, days);
}
```

`|` 讀作「或」。`4 | 6 | 9 | 11` 只要符合其中一個就算。

任何 pattern 都能用 `|` 連起來，包括 `enum` 的變體和範圍：

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn is_vertical(d: Direction) -> bool {
    match d {
        Direction::North | Direction::South => true,
        Direction::East | Direction::West => false,
    }
}

fn is_letter(c: char) -> bool {
    match c {
        'a'..='z' | 'A'..='Z' => true,
        _ => false,
    }
}

fn main() {
    println!("{}", is_vertical(Direction::South)); // true
    println!("{}", is_vertical(Direction::East));  // false
    println!("{}", is_letter('7'));                // false
}
```

別和條件用的 `||` 搞混：pattern 裡是**一條**直線，`if` 的條件裡是**兩條**。

## 重點整理

- 用 `|` 把幾個 pattern 連起來，符合其中之一就執行。
- 可以和變體、範圍一起用。
- pattern 用 `|`，條件用 `||`。
