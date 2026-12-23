# `if let`

## 本集目標

只關心一種情況時，用更短的寫法。

## 正文

只想處理 `Wait`，其他都不管，用 `match` 會多出一行沒有意義的東西：

```rust,ignore
match command {
    Command::Wait(seconds) => println!("等待 {} 秒", seconds),
    _ => {}
}
```

換成 `if let`：

```rust,editable
enum Command {
    Stop,
    Wait(i32),
}

fn run(command: Command) {
    if let Command::Wait(seconds) = command {
        println!("等待 {} 秒", seconds);
    }
}

fn main() {
    run(Command::Wait(5));
    run(Command::Stop); // 什麼都不印
}
```

讀作「**如果** `command` 符合 `Command::Wait(seconds)`，就做大括號裡的事」。`seconds` 只在大括號裡有效。

中間是一個 `=`，因為它不是在問相不相等，而是和 `let` 一樣，試著把右邊的值放進左邊的 pattern。

不符合時想做別的事，可以加 `else`：

```rust,editable
enum Command {
    Stop,
    Wait(i32),
}

fn main() {
    let command = Command::Stop;

    if let Command::Wait(seconds) = command {
        println!("等待 {} 秒", seconds);
    } else {
        println!("不用等");
    }
}
```

### `if let` 和 `match` 怎麼選？

`if let` 比較短，但編譯器不會檢查你有沒有漏掉其他變體。只在乎一種情況用 `if let`，每種情況都要處理用 `match`。

### 放在 guard 裡

`match` 的 guard 也可以寫 `if let`，表示「還要符合另一個 pattern」：

```rust,editable
enum Lookup {
    Found(i32),
    Missing,
}

fn price_of(id: i32) -> Lookup {
    match id {
        1 => Lookup::Found(30),
        2 => Lookup::Found(120),
        _ => Lookup::Missing,
    }
}

fn main() {
    for id in [1, 2, 3] {
        match id {
            n if let Lookup::Found(price) = price_of(n) => {
                println!("{} 號商品 {} 元", n, price);
            }
            n => println!("沒有 {} 號商品", n),
        }
    }
}
```

這種寫法比較少見，先看得懂就好。

## 重點整理

- `if let pattern = 值 { ... }`：符合才執行。
- 可以加 `else`。
- 只關心一種情況用 `if let`，要處理每種情況用 `match`。
- guard 裡也能用 `if let`。
