# `Semaphore` 與 backpressure

## 本集目標

限制同時進行的數量。

## 正文

要下載一千個檔案，一口氣開一千個連線，對方的伺服器可能會受不了，直接把你擋下來。我們希望**同時最多只有三個**。

`Semaphore`（號誌）就像停車場門口的號碼牌：總共三張，拿到才能進去，離開時還回來。沒有牌子了，就在門口等。

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::Semaphore;

#[tokio::main]
async fn main() {
    let tickets = Arc::new(Semaphore::new(3));
    let mut handles = Vec::new();

    for i in 1..=9 {
        let tickets = Arc::clone(&tickets);
        handles.push(tokio::spawn(async move {
            let _ticket = tickets.acquire().await.expect("號誌已經關閉");
            println!("開始下載 {}", i);
            tokio::time::sleep(Duration::from_millis(300)).await;
        })); // _ticket 在這裡自動歸還
    }

    for handle in handles {
        handle.await.expect("下載失敗");
    }
}
```

執行時會看到三個三個一組出現。

`acquire().await` 會拿到一張 **permit**（許可）。它和鎖的 guard 一樣，離開作用域時會自動歸還。所以變數要取名字，寫成 `_ticket` 可以，寫成 `_` 就會立刻歸還，等於沒有限制。這和第 10 章第 12 集的 guard 是同一個陷阱。

### backpressure

這個例子背後有一個重要的觀念。想像一條生產線，前面的人每秒做十個，後面的人每秒只能包裝三個。如果前面的人不管後面，東西會越堆越高，最後把倉庫塞爆。

比較好的做法是：**後面忙不過來時，讓前面慢下來**。這就叫做 **backpressure**（背壓）。

在程式裡，塞爆的倉庫就是記憶體。設計伺服器時，每個地方都應該想一想：「如果東西來得比處理得快，會怎麼樣？」答案通常應該是「容量有限，滿了就請對方等一下」。

`Semaphore` 就是一種方法。下一集的 channel 也有同樣的功能。

## 重點整理

- `Semaphore` 限制同時進行的數量，`acquire().await` 拿到 permit 才能繼續。
- permit 離開作用域時自動歸還，不要寫成 `let _ = ...`。
- backpressure：後面忙不過來時，讓前面慢下來。
