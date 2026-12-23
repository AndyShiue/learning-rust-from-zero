# 函數參數解構

## 本集目標

在參數的位置直接拆開，並了解哪些 pattern 能用在這裡。

## 正文

函數的參數同樣是 pattern：

```rust,editable
fn distance_squared((x1, y1): (i32, i32), (x2, y2): (i32, i32)) -> i32 {
    let dx = x2 - x1;
    let dy = y2 - y1;
    dx * dx + dy * dy
}

fn main() {
    println!("{}", distance_squared((0, 0), (3, 4))); // 25
}
```

冒號左邊是 pattern，右邊是型別。平常的 `x: i32`，左邊只是剛好是一個名字而已。對呼叫的人來說沒有差別，照樣傳 tuple 進去。

### 不是每種 pattern 都可以

```rust,compile_fail
enum Command {
    Stop,
    Wait(i32),
}

fn main() {
    let command = Command::Stop;
    let Command::Wait(seconds) = command; // 錯誤：可能不是 Wait
    println!("{}", seconds);
}
```

`(x, y)` 一定能對上任何一個有兩個值的 tuple。但 `Command::Wait(seconds)` 不一定對得上：萬一 `command` 是 `Stop`，`seconds` 要是多少？

- **一定會成功**的 pattern 叫 **irrefutable**（不可反駁的），例如 `x`、`(a, b)`、`Point { x, y }`。
- **可能失敗**的 pattern 叫 **refutable**（可反駁的），例如 `Command::Wait(s)`、`0`、`1..=5`。

`let`、`for` 和函數參數沒有「不符合的話怎麼辦」的寫法，所以只接受一定會成功的。

判斷的時候要看型別。`[first, ..]` 對長度 3 的陣列一定成功，對切片就可能失敗，因為切片可能是空的。

那可能失敗的 pattern 就只能用 `match` 了嗎？接下來三集就是答案。

## 重點整理

- 函數參數可以寫成 `pattern: 型別`。
- `let`、`for`、函數參數只接受**一定會成功**的 pattern。
- 可能失敗的 pattern 要用在能處理失敗的地方，例如 `match`。
