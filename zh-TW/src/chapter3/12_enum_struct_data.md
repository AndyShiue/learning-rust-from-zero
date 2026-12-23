# `enum` 攜帶 `struct` variant

## 本集目標

讓變體帶著有名字的欄位。

## 正文

`Command::Move(3, -2)` 的兩個數字，哪個是 x、哪個是 y？和 `struct` 一樣，可以替它們取名字：

```rust,editable
enum Command {
    Stop,
    Wait(i32),
    Move { dx: i32, dy: i32 },
}

fn main() {
    let _a = Command::Move { dx: 3, dy: -2 };

    let dx = 0;
    let dy = 5;
    let _b = Command::Move { dx, dy }; // field shorthand 也能用

    let _c = Command::Wait(5);
    let _d = Command::Stop;
    println!("命令準備好了");
}
```

這叫 **`struct` variant**。同一個 `enum` 裡三種寫法可以混用：

- 不需要資料：`Stop`。
- 意思很明顯：`Wait(i32)`。
- 光看順序會搞混：`Move { dx: i32, dy: i32 }`。

讀到這裡可以停一下，看看這個 `enum`。就算沒看過任何其他程式碼，你也已經知道這台機器人能做什麼、每件事需要什麼資訊。這就是為什麼讀程式常從型別開始。

## 重點整理

- 變體可以帶有名字的欄位：`Move { dx: i32, dy: i32 }`。
- 建立時寫法和 `struct` 一樣，也能用 field shorthand。
- 同一個 `enum` 可以混用不同形式的變體。
