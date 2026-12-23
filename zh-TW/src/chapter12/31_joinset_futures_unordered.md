# `JoinSet` 與 `FuturesUnordered`

## 本集目標

處理數量不固定的工作，誰先完成就先處理誰。

## 正文

`join!` 的數量在寫程式時就固定了，而且要等全部完成。如果要下載一整串網址，希望完成一個就處理一個，就要用別的方法。

### `JoinSet`：一群背景工作

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::task::JoinSet;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let mut set = JoinSet::new();

    for (name, millis) in [("大檔案", 300), ("小檔案", 100), ("中檔案", 200)] {
        set.spawn(async move {
            sleep(Duration::from_millis(millis)).await;
            name
        });
    }

    while let Some(result) = set.join_next().await {
        match result {
            Ok(name) => println!("{}下載完成", name),
            Err(e) => println!("有工作失敗了：{}", e),
        }
    }
}
```

順序是小、中、大，誰先完成就先拿到誰。

- `spawn` 和 `tokio::spawn` 一樣，每個都是獨立的 `Task`，可以平行，也要求 `Send + 'static`。
- `join_next().await` 拿到下一個完成的結果。全部都拿完了，就回傳 `None`。
- `abort_all()` 會取消全部的工作。
- 和單獨的 `JoinHandle` 不同，**`JoinSet` 消失時，裡面沒做完的工作都會被取消**。不用擔心有工作忘在背景。

想限制同時進行的數量，可以搭配 `Semaphore`，或是在 `spawn` 之前先看看 `set.len()`，太多的話就先 `join_next`。

### `FuturesUnordered`：都在同一個 `Task` 裡

`futures` 這個 `crate` 提供了另一種選擇：

```bash
cargo add futures
```

```rust,editable
# extern crate futures;
# extern crate tokio;
#
use futures::stream::{FuturesUnordered, StreamExt};
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let names = vec![String::from("三個字"), String::from("字"), String::from("兩字")];
    let mut tasks = FuturesUnordered::new();

    for name in &names { // 只是借用
        tasks.push(async move {
            let count = name.chars().count();
            sleep(Duration::from_millis(100 * count as u64)).await;
            (name, count)
        });
    }

    while let Some((name, count)) = tasks.next().await {
        println!("{}：{}", name, count);
    }
}
```

它比較像「數量可以改變的 `join!`」。所有的 `Future` 都在**目前的 `Task`** 裡輪流前進，不需要 `spawn`，所以可以借用區域變數，也不要求 `Send`。它自己是一個 `Stream`，所以用 `next().await` 拿結果。

和我們在第 9 集寫的 `JoinAll` 比起來，它更聰明：只會 `poll` 真的被叫醒的那幾個，不會每次都全部問一遍。

### 怎麼選

| | `JoinSet` | `FuturesUnordered` |
|---|---|---|
| 每個工作是獨立的 `Task` 嗎？ | 是 | 不是 |
| 可以平行嗎？ | 可以 | 不行，一個卡住大家一起卡 |
| 可以借用區域變數嗎？ | 不行 | 可以 |
| 限定 Tokio 嗎？ | 是 | 不是 |

不確定的話，先選 `JoinSet`。

## 重點整理

- `JoinSet` 管理一群獨立的背景工作，先完成的先拿到，消失時會取消剩下的。
- `FuturesUnordered` 在同一個 `Task` 裡輪流，可以借用區域變數。
