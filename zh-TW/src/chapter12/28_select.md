# `select!`

## 本集目標

同時等好幾件事，誰先好就處理誰。

## 正文

`join!` 是全部都要等到。`select!` 是**等到其中一個**，其他的就取消。

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn ask(name: &str, millis: u64) -> String {
    sleep(Duration::from_millis(millis)).await;
    format!("{}的答案", name)
}

#[tokio::main]
async fn main() {
    let answer = tokio::select! {
        a = ask("伺服器甲", 300) => a,
        b = ask("伺服器乙", 100) => b,
        _ = sleep(Duration::from_secs(1)) => String::from("沒有人回答"),
    };
    println!("{}", answer);
}
```

每一行叫做一個**分支**（branch），寫法是：

```ignore
pattern = Future => 完成之後要做的事
```

- `Future` 後面**不用寫** `.await`。
- 完成後的結果會放進左邊的 pattern，不需要就寫 `_`。
- 和 `match` 一樣，整個 `select!` 會得到一個值，每個分支的型別要相同。

上一集的 `timeout`，其實就是「工作」和「計時器」在比賽，看誰先完成。

### 放在迴圈裡

最常見的用法，是一邊處理工作，一邊留意有沒有人叫你停下來：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::{mpsc, oneshot};
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (jobs, mut inbox) = mpsc::channel(8);
    let (stop, mut stopped) = oneshot::channel::<()>();

    tokio::spawn(async move {
        for i in 1.. {
            if jobs.send(i).await.is_err() {
                break; // 沒有人在收了
            }
            sleep(Duration::from_millis(100)).await;
        }
    });
    tokio::spawn(async move {
        sleep(Duration::from_millis(350)).await;
        let _ = stop.send(());
    });

    loop {
        tokio::select! {
            job = inbox.recv() => match job {
                Some(n) => println!("處理工作 {}", n),
                None => break,
            },
            _ = &mut stopped => {
                println!("收到停止的通知");
                break;
            }
        }
    }
}
```

`&mut stopped` 是只借用這個 `Future`，不把它交出去，這樣下一圈才能繼續等同一個。（只要 `Future` 可以自由搬動，也就是有第 18 集的 `Unpin`，它的 `&mut` 本身也算是一個 `Future`。沒有 `Unpin` 的，要像下面那樣先用 `pin!` 固定。）

### 每一圈都會取消輸的人

`select!` 每次結束，沒完成的 `Future` 都會被丟掉，也就是上一集的取消。在迴圈裡，**每一圈都會發生一次**。所以放進去的東西，要能安全地取消：

- `inbox.recv()` 是安全的，被取消時不會弄丟訊息。
- `read_exact` 不安全。只要別的分支先完成，讀到一半的進度就沒了。

計時器也有類似的問題。如果在迴圈裡寫 `_ = sleep(Duration::from_secs(1))`，每一圈都會**重新開始倒數**，只要一直有工作進來，就永遠不會到期。想要整個迴圈共用一個期限，要把它放在外面，用第 19 集的 `pin!` 固定，再借用：

```rust,ignore
let mut deadline = pin!(sleep(Duration::from_secs(1)));
loop {
    tokio::select! {
        Some(job) = inbox.recv() => handle(job),
        _ = &mut deadline => break,
    }
}
```

安全的原則是：**`select!` 只用來等「下一件事是什麼」，真正的處理放在後面的大括號裡，或是 `select!` 外面**。已經選中的分支，大括號裡的內容不會被其他分支打斷。

### 加上條件

```rust,ignore
tokio::select! {
    Some(job) = inbox.recv(), if !paused => handle(job).await,
    Some(cmd) = commands.recv() => run(cmd),
    else => break,
}
```

- **`if 條件`**：條件不成立，這一次就不等這個分支。（要注意，等號右邊的表達式還是會被計算，只是產生的 `Future` 不會被 `poll`。）
- **pattern 不符合**：例如 `recv()` 得到 `None`，對不上 `Some(job)`，這個分支就會退出，繼續等其他的。
- **`else`**：全部的分支都退出時執行。沒有寫 `else` 又全部退出的話，會 panic。

### 誰有優先權？

好幾個同時完成時，`select!` 會隨機選擇從哪一個開始檢查，避免總是同一個人贏。

如果需要固定由上往下檢查，可以在最前面加上 `biased;`。這時候順序就很重要：如果第一個分支永遠都有事做，後面的就永遠輪不到。所以「停止的通知」應該放在最上面。

## 重點整理

- `select!` 等到第一個完成的分支，其他的會被取消。
- 在迴圈裡使用時，每一圈都會取消，只放 cancellation safe 的操作。
- 用 `select!` 等下一件事，真正的處理放在大括號裡或外面。
- 可以用 `if` 加條件、用 `else` 處理全部退出的情況、用 `biased;` 固定順序。
