# `join!`

## 本集目標

同時等好幾件事，全部完成才繼續。

## 正文

```rust,editable
# extern crate tokio;
#
use std::time::{Duration, Instant};
use tokio::time::sleep;

async fn load_name() -> String {
    sleep(Duration::from_millis(300)).await;
    String::from("小明")
}

async fn load_score() -> i32 {
    sleep(Duration::from_millis(200)).await;
    95
}

#[tokio::main]
async fn main() {
    let start = Instant::now();
    let (name, score) = tokio::join!(load_name(), load_score());
    println!("{}：{} 分", name, score);
    println!("花了大約 {} 毫秒", start.elapsed().as_millis());
}
```

結果是一個 tuple，順序和你寫的一樣。總共大約 300 毫秒，而不是 500。裡面不需要自己寫 `.await`。

這就是第 9 集的 `JoinAll`，不過有兩個進步：每個 `Future` 可以回傳**不同的型別**，而且不需要 `Box`。

如果每個都回傳 `Result`，可以用 `try_join!`，任何一個失敗就立刻結束，回傳那個錯誤。

### 和 `spawn` 有什麼不同？

| | `join!` | `spawn` |
|---|---|---|
| 是獨立的 `Task` 嗎？ | 不是，都在目前的 `Task` 裡輪流 | 是 |
| 可以真的平行嗎？ | 不行 | 可以在不同的執行緒上 |
| 可以借用區域變數嗎？ | 可以 | 不行，需要 `'static` |
| 需要 `Send` 嗎？ | 自己不要求 | 需要 |

因為都在同一個 `Task` 裡輪流，只要有一個長時間不讓出，其他幾個也會一起卡住。

大致上，「我現在需要這幾個結果，才能繼續」就用 `join!`。「這是一件獨立的工作，讓它自己去跑」就用 `spawn`。

### 為什麼是巨集？

`join!` 可以放兩個、三個、五個 `Future`，型別都不一樣，回傳的 tuple 也跟著不同。函數的參數數量是固定的，做不到這件事，巨集則可以依照你寫的內容產生程式碼。

數量要到執行時期才知道的話，`join!` 就不能用了，之後會介紹 `JoinSet`。

## 重點整理

- `join!` 同時等很多個 `Future`，全部完成後得到一個 tuple。
- 它們在同一個 `Task` 裡輪流前進，不是平行。
- `try_join!` 遇到第一個錯誤就會結束。
