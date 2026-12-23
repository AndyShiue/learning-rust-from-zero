# graceful shutdown

## 本集目標

把學過的工具組合起來，讓程式好好地結束。

## 正文

伺服器要更新時，如果直接關掉，處理到一半的請求就會中斷，資料可能只寫了一半。比較好的做法像餐廳打烊：門口掛上「不再接待新客人」，讓裡面的客人把飯吃完，然後才關燈。這就叫做 **graceful shutdown**。

需要三個步驟，每一步都有學過的工具可以用：

1. **知道該結束了**：`tokio::signal::ctrl_c()`，使用者按下 Ctrl+C 時完成。（真正的伺服器上，系統通常是送來另一種叫 SIGTERM 的訊號，Tokio 也有等它的方法。）
2. **通知每一個工作**：`watch` channel。
3. **等大家收拾好**：`JoinSet`，加上 `timeout`，避免有人一直不走。

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::watch;
use tokio::task::JoinSet;
use tokio::time::{sleep, timeout};

async fn next_job() {
    sleep(Duration::from_millis(100)).await; // 假裝在等新的工作
}

async fn process(id: u32, job: u32) {
    println!("{} 號：開始工作 {}", id, job);
    sleep(Duration::from_millis(150)).await;
    println!("{} 號：完成工作 {}", id, job);
}

async fn worker(id: u32, mut closing: watch::Receiver<bool>) {
    for job in 1.. {
        tokio::select! {
            _ = closing.changed() => {
                println!("{} 號：下班了", id);
                return;
            }
            _ = next_job() => {}
        }
        process(id, job).await; // 在 select! 外面，不會被打斷
    }
}

async fn wait_for_stop() {
    tokio::select! {
        _ = tokio::signal::ctrl_c() => println!("收到 Ctrl+C"),
        _ = sleep(Duration::from_millis(400)) => println!("時間到，自動打烊"),
    }
}

#[tokio::main]
async fn main() {
    let (close, closing) = watch::channel(false);
    let mut workers = JoinSet::new();
    for id in 1..=2 {
        workers.spawn(worker(id, closing.clone()));
    }

    wait_for_stop().await;    // 1. 等通知
    let _ = close.send(true); // 2. 告訴大家

    let drain = async { // 3. 等大家收拾
        while let Some(result) = workers.join_next().await {
            if let Err(e) = result {
                eprintln!("有工作異常結束：{}", e);
            }
        }
    };
    if timeout(Duration::from_secs(5), drain).await.is_err() {
        println!("等太久了，強制結束");
        workers.abort_all();
    }
    println!("關燈");
}
```

（為了方便在網頁上執行，這裡加了 0.4 秒後自動結束。真正的伺服器只會等待通知。）

「自動打烊」出現之後，正在做的工作還是會印出「完成」，然後才下班。

### 取消的界線

最關鍵的設計，是 `worker` 裡 `select!` 的位置：

- **等待新工作**放在 `select!` 裡面。這時候手上什麼都沒有，被取消也沒關係。
- **處理工作**放在 `select!` 外面。一旦開始，就會做到完。

如果把 `process` 也放進 `select!` 的等號右邊，通知一來，工作就會在中途被丟掉。這就是前幾集 cancellation safety 的實際應用。

### 強制結束也有極限

`abort_all()` 只是提出取消的要求，要等到對方下一次 `.await` 才會生效。如果有人在做很久的計算，或是 `spawn_blocking` 已經開始的工作，就沒辦法這樣停下來。

### 更專門的工具

`tokio-util` 這個 `crate` 提供了 `CancellationToken`，用來取代 `watch`，意思更清楚：

```rust
# extern crate tokio;
# extern crate tokio_util;
#
# use std::time::Duration;
# use tokio::time::sleep;
use tokio_util::sync::CancellationToken;

# async fn next_job() {
#     sleep(Duration::from_millis(100)).await;
# }
#
# async fn process(id: u32, job: u32) {
#     sleep(Duration::from_millis(150)).await;
#     println!("{} 號：完成工作 {}", id, job);
# }
#
async fn worker(id: u32, token: CancellationToken) {
    for job in 1.. {
        tokio::select! {
            _ = token.cancelled() => return,
            _ = next_job() => {}
        }
        process(id, job).await;
    }
}

#[tokio::main]
async fn main() {
    let token = CancellationToken::new();
    let handle = tokio::spawn(worker(1, token.clone()));

    sleep(Duration::from_millis(400)).await;
    token.cancel(); // 通知所有拿著 token 的人
    handle.await.expect("工作失敗");
    println!("結束");
}
```

用 `clone` 分給每個人，呼叫一次 `cancel()`，大家都會收到。

## 重點整理

- graceful shutdown：停止接受新工作，做完手上的，再結束。
- 用 `ctrl_c()` 得到通知，用 `watch` 或 `CancellationToken` 告訴大家，用 `JoinSet` 等待收拾，並加上時間限制。
- 等待放在 `select!` 裡，處理放在外面。
