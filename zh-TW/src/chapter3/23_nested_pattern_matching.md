# 巢狀 pattern matching

## 本集目標

用一個 pattern 看穿好幾層資料。

## 正文

型別可以一層包一層，pattern 也可以：

```rust,editable
enum Direction {
    Left,
    Right,
}

enum Command {
    Stop,
    Turn(Direction),
    Move { to: (i32, i32), fast: bool },
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("停止"),
        Command::Turn(Direction::Left) => println!("左轉"),
        Command::Turn(Direction::Right) => println!("右轉"),
        Command::Move { to: (0, 0), .. } => println!("回到原點"),
        Command::Move { to: (x, y), fast: true } => println!("衝向 ({}, {})", x, y),
        Command::Move { to: (x, y), fast: false } => println!("走到 ({}, {})", x, y),
    }
}

fn main() {
    run(Command::Turn(Direction::Left));
    run(Command::Move { to: (0, 0), fast: true });
    run(Command::Move { to: (3, 4), fast: true });
    run(Command::Move { to: (1, 2), fast: false });
    run(Command::Turn(Direction::Right));
    run(Command::Stop);
}
```

沒有新的語法，只是把學過的 pattern 放進另一個 pattern 裡。

遇到長的 pattern，**從外往內讀**。以 `Command::Move { to: (x, y), fast: true }` 為例：

1. 是 `Move` 嗎？
2. `to` 是一個 tuple，把裡面兩個值叫做 `x` 和 `y`。
3. `fast` 必須是 `true`。

全部都對，才算符合。資料長什麼形狀，pattern 就寫成什麼形狀。

如果不用巢狀的寫法，就要在 `Turn(d)` 的分支裡再寫一次 `match d`。兩種都可以，情況不多時，攤平成一層比較好讀。

## 重點整理

- pattern 可以一層包一層，形狀和資料對應。
- 從外往內讀，每一層都符合才算數。
- 前面學過的 `_`、`..`、範圍、固定值都能放在裡面。
