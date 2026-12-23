# `match` 解構 `struct` variant

## 本集目標

取出有名字的欄位，並在 pattern 裡混用固定的值。

## 正文

```rust,editable
enum Command {
    Stop,
    Move { dx: i32, dy: i32 },
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("停止"),
        Command::Move { dx: 0, dy: 0 } => println!("原地不動"),
        Command::Move { dx: x, dy: 0 } => println!("水平移動 {}", x),
        Command::Move { dx, dy } => println!("移動 x {}、y {}", dx, dy),
    }
}

fn main() {
    run(Command::Move { dx: 0, dy: 0 });
    run(Command::Move { dx: 5, dy: 0 });
    run(Command::Move { dx: 3, dy: -2 });
    run(Command::Stop);
}
```

冒號左邊是欄位的名字，右邊可以放兩種東西：

- **變數名字**：什麼值都符合，並且把它取出來。`dx: x` 把 `dx` 欄位取出來叫 `x`。
- **固定的值**：必須剛好相等才符合。`dy: 0` 只接受 `dy` 是 0 的情況。

變數想和欄位同名時，一樣可以簡寫：`Command::Move { dx, dy }` 就是 `Command::Move { dx: dx, dy: dy }`。

### 順序很重要

`match` 由上往下，找到第一個符合的就停。`Move { dx, dy }` 什麼都接受，如果放在最前面，另外兩個 `Move` 分支就永遠輪不到，編譯器也會警告你。所以**特殊的情況放前面，一般的情況放後面**。

### 一般的 `struct` 也可以

```rust,editable
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 0, y: 4 };

    match p {
        Point { x: 0, y: 0 } => println!("原點"),
        Point { x: 0, y } => println!("在 y 軸上，y = {}", y),
        Point { x, y: 0 } => println!("在 x 軸上，x = {}", x),
        Point { x, y } => println!("({}, {})", x, y),
    }
}
```

`Point` 只有一種樣子，不必檢查是哪個變體，但一樣可以依照欄位的值來分支。

## 重點整理

- 用 `欄位: 變數` 取出欄位，同名時可以簡寫。
- 用 `欄位: 固定的值` 來限制條件，兩種可以混用。
- 特殊的 pattern 放前面，一般的放後面。
- 一般的 `struct` 也能這樣 `match`。
