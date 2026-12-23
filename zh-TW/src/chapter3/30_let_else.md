# `let else`

## 本集目標

不符合就離開，符合就繼續往下。

## 正文

`if let` 取出來的變數只能在大括號裡用。如果後面的一大段程式都需要它，就全部得擠在大括號裡。

`let ... else` 反過來處理：**先把失敗的情況趕走**，成功的變數留在外面用：

```rust,editable
enum Command {
    Stop,
    Walk(i32),
}

fn run(command: Command) {
    let Command::Walk(steps) = command else {
        println!("不是走路的命令，跳過");
        return;
    };

    println!("準備走 {} 步", steps);
    println!("需要 {} 格電", steps * 2);
}

fn main() {
    run(Command::Stop);
    run(Command::Walk(10));
}
```

符合時，`steps` 可以一直用到函數結束。不符合時，執行 `else` 的大括號。

`else` 裡**一定要離開**，例如 `return`、`break` 或 `continue`。因為沒有符合，`steps` 根本不存在，不能讓程式繼續往下走。注意最後的大括號後面有分號。

這就是第 2 章第 9 集的 guard clause，只是現在擋下的是「pattern 不符合」。

### 該用哪一個？

| 想做的事 | 寫法 |
|---|---|
| 每種情況都要處理 | `match` |
| 只有一種情況要處理 | `if let` |
| 符合就一直重複 | `while let` |
| 不符合就離開，後面都要用到取出的值 | `let else` |

它們用的都是同一套 pattern。

## 重點整理

- `let pattern = 值 else { 離開 };`：不符合就執行 `else`，而且必須離開。
- 取出的變數在後面都能用，不必多一層大括號。

恭喜你完成了第 3 章！🎉 現在你會自己設計型別，也會依照資料的形狀做不同的事。不過這一章留了一個謎題：為什麼 `self` 會把值「用掉」？下一章就要揭曉 Rust 最獨特的概念，所有權。
