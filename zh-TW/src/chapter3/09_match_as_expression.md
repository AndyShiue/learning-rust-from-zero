# `match` 當表達式

## 本集目標

讓 `match` 算出一個值。

## 正文

`match` 和 `if` 一樣是表達式，每個分支的值就是整個 `match` 的值：

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

impl Direction {
    fn turn_right(self) -> Self {
        match self {
            Self::North => Self::East,
            Self::East => Self::South,
            Self::South => Self::West,
            Self::West => Self::North,
        }
    }

    fn degrees(self) -> i32 {
        match self {
            Self::North => 0,
            Self::East => 90,
            Self::South => 180,
            Self::West => 270,
        }
    }
}

fn main() {
    let d = Direction::North;
    let d = d.turn_right().turn_right();
    let angle = d.degrees();
    println!("{} 度", angle); // 180
}
```

`enum` 也可以有 `impl`。`match self { ... }` 是函數的最後一個表達式，後面沒有分號，所以它的值就是回傳值。這種「整個方法就是一個 `match`」的寫法非常常見。

`d.turn_right().turn_right()` 可以連著寫：第一次呼叫交回一個 `Direction`，再對它呼叫第二次。

和 `if` 一樣，每個分支的值型別必須相同。

如果把 `match` 放在 `let` 的右邊，記得最後的分號：`let x = match d { ... };`。這個分號是 `let` 的，不是 `match` 的。

## 重點整理

- `match` 是表達式，可以當作值使用，例如放在 `let` 右邊或函數最後。
- 每個分支的值型別要相同。
- `enum` 也可以有 `impl` 和 method。
