# `match` C-style `enum`

## 本集目標

根據 `enum` 是哪一個變體，做不同的事。

## 正文

```rust,editable
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let d = Direction::East;

    match d {
        Direction::North => println!("往上走"),
        Direction::East => println!("往右走"),
        Direction::South => println!("往下走"),
        Direction::West => println!("往左走"),
    }
}
```

`match` 後面放要檢查的值，大括號裡的每一行是一個**分支**（arm）：`=>` 左邊是「長什麼樣子」，右邊是「那就做什麼」。Rust 由上往下找，執行第一個符合的分支，然後離開。這裡會印出「往右走」。

`=>` 左邊的東西叫做 **pattern**（模式），這種比對方式叫 **pattern matching**（模式匹配）。之後會看到 pattern 能做的事比想像中多很多。

### 一個都不能漏

```rust,compile_fail
enum Direction {
    North,
    East,
    South,
    West,
}

fn main() {
    let d = Direction::East;

    match d { // 錯誤：沒有處理 South 和 West
        Direction::North => println!("往上走"),
        Direction::East => println!("往右走"),
    }
}
```

`match` 必須處理**所有可能**，漏掉就不能編譯，而且編譯器會直接告訴你漏了哪幾個。

這在修改程式時特別有用。假設之後替 `Direction` 加上 `Up` 和 `Down`，所有還沒處理它們的 `match` 都會變成編譯錯誤，等於自動列出一張「還有這些地方要改」的清單。一長串的 `if` 和 `else if` 就沒有這個好處。

## 重點整理

- `match 值 { 模式 => 做什麼, ... }` 由上往下，執行第一個符合的分支。
- `=>` 左邊的叫 pattern（模式）。
- `match` 必須涵蓋所有可能，漏掉會編譯失敗。
