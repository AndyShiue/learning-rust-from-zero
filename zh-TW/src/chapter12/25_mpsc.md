# `mpsc`

## 本集目標

在 `Task` 之間傳遞訊息。

## 正文

第 10 章第 11 集用過標準庫的 channel。Tokio 也有自己的版本，等待的時候會讓出執行緒：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(2); // 最多放 2 個

    tokio::spawn(async move {
        for i in 1..=5 {
            tx.send(i).await.expect("沒有人在收");
            println!("放進 {}", i);
        }
    }); // tx 在這裡消失

    while let Some(n) = rx.recv().await {
        println!("      處理 {}", n);
        tokio::time::sleep(Duration::from_millis(200)).await;
    }
    println!("全部處理完了");
}
```

- `tx` 可以 `clone`，讓很多個 `Task` 一起送。`rx` 只有一個。
- `recv().await` 回傳 `Option`。所有的 `tx` 都消失，而且剩下的訊息都拿完之後，就會得到 `None`，迴圈自然結束。

### 為什麼 `send` 也要 `.await`？

因為它**可能要等**。建立的時候說好最多放 2 個，放滿了，`send` 就會等到有空位為止。你可以看到，一開始很快就放進幾個，之後就要配合處理的速度。

這就是上一集說的 backpressure：處理的人慢，放的人就跟著慢下來，記憶體不會無限增加。

Tokio 也有沒有上限的 `unbounded_channel`，它的 `send` 不需要 `.await`，但也沒有這層保護。除非你確定數量不會失控，否則用有上限的比較安全。

### 常見的結構

一個 `Task` 專門管理某些資料，其他人都用 channel 送請求給它。資料只有一個擁有者，完全不需要鎖。這種設計在非同步的程式裡很常見，叫做 **actor**。

## 重點整理

- `tokio::sync::mpsc::channel(容量)` 建立有上限的 channel。
- 滿了的時候，`send().await` 會等待，形成 backpressure。
- 所有的 `tx` 消失、訊息拿完之後，`recv` 會回傳 `None`。
