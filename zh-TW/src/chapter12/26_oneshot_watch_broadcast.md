# `oneshot`、`watch` 與 `broadcast`

## 本集目標

依照需求選擇合適的 channel。

## 正文

Tokio 有四種 channel。除了 `mpsc`，還有這三種。

### `oneshot`：只送一次

一個人送，一個人收，只有一個值。最適合「請你算一個東西，算好告訴我」：

```rust,editable
# extern crate tokio;
#
use tokio::sync::{mpsc, oneshot};

struct Request {
    n: i32,
    reply: oneshot::Sender<i32>, // 答案送到這裡
}

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel::<Request>(8);

    tokio::spawn(async move {
        while let Some(request) = rx.recv().await {
            let _ = request.reply.send(request.n * 2); // 不用 .await
        }
    });

    let (reply, answer) = oneshot::channel();
    tx.send(Request { n: 21, reply }).await.expect("沒有人在收");
    println!("{}", answer.await.expect("沒有得到回覆"));
}
```

`send` 會拿走 `self`，所以只能用一次。收的那一端自己就是 `Future`，直接 `.await`。這個例子就是上一集說的 actor，把回信的地址一起放在請求裡。

### `watch`：只關心最新的

像一個公告欄，上面永遠只有**最新的**內容。適合設定、狀態這類東西：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = watch::channel("準備中");
    println!("一開始：{}", *rx.borrow());

    tokio::spawn(async move {
        for state in ["執行中", "快好了", "完成"] {
            tokio::time::sleep(Duration::from_millis(100)).await;
            let _ = tx.send(state);
        }
    });

    while rx.changed().await.is_ok() {
        println!("更新了：{}", *rx.borrow_and_update());
    }
}
```

`changed().await` 等到內容有更新，再把它讀出來。如果看得不夠快，中間的內容就會**直接錯過**，只看得到最後一個。接收的人可以有很多個，用 `rx.clone()` 增加。

### `broadcast`：每個人都收到每一則

像廣播電台，每個聽眾都會聽到全部的內容：

```rust,editable
# extern crate tokio;
#
use tokio::sync::broadcast;

#[tokio::main]
async fn main() {
    let (tx, mut a) = broadcast::channel(16);
    let mut b = tx.subscribe();

    tx.send("開會了").expect("沒有人在聽");
    tx.send("吃飯了").expect("沒有人在聽");

    println!("a：{}", a.recv().await.expect("接收失敗"));
    println!("a：{}", a.recv().await.expect("接收失敗"));
    println!("b：{}", b.recv().await.expect("接收失敗"));
}
```

- 每個人收到的都是一份 `clone`，所以訊息的型別要能 `clone`。
- 只會聽到**訂閱之後**的訊息。
- 每個人有自己的進度。如果有人太慢，落後超過容量，最舊的訊息就會被丟掉。這時候 `recv` 會回傳 `Lagged(n)` 錯誤，告訴你漏掉了幾則，之後還可以繼續收。

### 怎麼選

| | 誰送 | 誰收 | 收到什麼 |
|---|---|---|---|
| `mpsc` | 很多個 | 一個 | 每一則都會被處理一次 |
| `oneshot` | 一個 | 一個 | 只有一個值 |
| `watch` | 很多個 | 很多個 | 只有最新的值 |
| `broadcast` | 很多個 | 很多個 | 每個人都收到每一則 |

## 重點整理

- `oneshot`：回覆一個結果。
- `watch`：公布最新的狀態，可能會錯過中間的變化。
- `broadcast`：讓每個人都收到每一則，太慢會收到 `Lagged`。
