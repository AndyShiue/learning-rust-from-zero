# `match` 解構 tuple variant

## 本集目標

用 `match` 取出變體裡面的資料。

## 正文

```rust,editable
enum Command {
    Stop,
    Wait(i32),
    Move(i32, i32),
}

fn run(command: Command) {
    match command {
        Command::Stop => println!("停止"),
        Command::Wait(seconds) => println!("等待 {} 秒", seconds),
        Command::Move(dx, dy) => println!("移動 x {}、y {}", dx, dy),
    }
}

fn main() {
    run(Command::Move(3, -2));
    run(Command::Wait(5));
    run(Command::Stop);
}
```

`Command::Wait(seconds)` 這個 pattern 同時做了兩件事：

1. **檢查**：`command` 是不是 `Wait`？
2. **取出**：如果是，把裡面的數字取出來，叫做 `seconds`。

`seconds` 是當場建立的新變數，名字隨你取，只在這個分支裡有效。

對照一下建立和取出，會發現它們長得一模一樣，只是方向相反：

```ignore
Command::Wait(5)          建立：把 5 放進去
Command::Wait(seconds)    取出：把裡面的東西拿出來，叫 seconds
```

把一個組合起來的值拆開、取出裡面的部分，叫做**解構**（destructuring）。

### 拿不到不存在的資料

在 `Stop` 的分支裡，沒有任何方法可以拿到秒數，因為它根本沒有。要先確認是哪一種，才能碰裡面的資料，這個順序由語法強制保證，想忘記檢查都不行。

## 重點整理

- pattern 裡寫變數名字，會把那個位置的資料取出來。
- `Command::Wait(seconds)` 同時檢查變體並取出資料。
- 取出的寫法和建立的寫法形狀相同，方向相反，叫做**解構**。
