# `enum` 攜帶 tuple variant

## 本集目標

讓 `enum` 的變體帶著資料。

## 正文

機器人會收到命令：停止、等待幾秒、移動一段距離。「停止」不需要其他資訊，但「等待」要知道幾秒，「移動」要知道往哪裡、多遠。

`enum` 的每個變體可以各自帶不同的資料：

```rust,editable
enum Command {
    Stop,
    Wait(i32),      // 帶一個數字：秒數
    Move(i32, i32), // 帶兩個數字：x 和 y 的距離
}

fn main() {
    let _a = Command::Stop;
    let _b = Command::Wait(5);
    let _c = Command::Move(3, -2);
    println!("三個命令準備好了");
}
```

寫法像 tuple，所以叫 **tuple variant**。不管是哪一種，`_a`、`_b`、`_c` 的型別都是 `Command`，因此可以放進同一個陣列，或傳給同一個函數。

### 為什麼不用 `struct`？

如果寫成這樣：

```rust,noplayground
struct Command {
    kind: i32, // 0 停止，1 等待，2 移動
    seconds: i32,
    dx: i32,
    dy: i32,
}
#
# fn main() {}
```

「停止」的時候，`seconds`、`dx`、`dy` 要填什麼？填 0 嗎？萬一有人忘了檢查 `kind`，拿了不該拿的 `seconds` 呢？

用 `enum` 就沒有這些問題：`Stop` 根本沒有秒數可以拿。**每種情況只帶它需要的資料**。

要取出裡面的資料，得先確定它是哪一個變體，所以還是要靠 `match`。再看一種寫法之後，就來學怎麼拿。

## 重點整理

- 變體可以帶資料：`Wait(i32)`，建立時寫 `Command::Wait(5)`。
- 每個變體帶的資料可以不同，也可以不帶。
- 不管哪個變體，都是同一個型別。
