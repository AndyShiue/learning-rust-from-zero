# `enum`（C-style）

## 本集目標

定義一個「只能是這幾種之一」的型別。

## 正文

機器人面對的方向只有四種。用數字代表的話，0 是北、1 是東……那 7 是什麼？編譯器不會阻止你寫出沒有意義的 7。

`enum`（enumeration，列舉）可以把所有可能一一列出來：

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let _a = Direction::North;
    let _b: Direction = Direction::West;
    println!("兩個方向都準備好了");
}
```

`Direction` 是一個新型別，它的值只能是這四個之一。每一種可能叫做一個 **variant**（變體）。用的時候寫 `型別::變體`，`::` 和上一次看到的意思相同，就是「`Direction` 底下的 `North`」。

這樣一來，不存在的方向根本寫不出來。**讓錯誤的狀態沒辦法被寫出來**，是 Rust 很重要的設計觀念。

（標題裡的 C-style，是指每個 variant 都只有名字，沒有帶著其他資料。C 是一個歷史悠久的程式語言，它的 `enum` 就是這樣。Rust 的 `enum` 還可以帶資料，第 11 集會介紹。）

### `struct` 和 `enum` 的差別

- `struct`：這些**全部都有**。機器人有 x、有 y，**也**有電量。
- `enum`：這些**選一個**。方向是北，**或**東，**或**南，**或**西。

設計型別的時候，先問自己是「而且」還是「或者」，通常就知道該用哪一個。

### 能不能用 `==` 比較？

```rust,compile_fail
enum Direction {
    North,
    South,
}

fn main() {
    let d = Direction::North;
    if d == Direction::North { // 錯誤：Direction 還不能用 == 比較
        println!("朝北");
    }
}
```

自己定義的型別，預設不能用 `==`，也不能印出來。想知道它是哪一個，要用下一集的 `match`。

## 重點整理

- `enum 名字 { 變體, ... }` 定義一個只能「多選一」的型別。
- 用 `型別::變體` 建立值。
- `struct` 是「全部都有」，`enum` 是「其中之一」。
- 列出所有可能，不合理的值就寫不出來。
