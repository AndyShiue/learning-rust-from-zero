# `AsyncRead` 與 `AsyncWrite`

## 本集目標

認識非同步的讀寫，以及「取消」。

## 正文

### 非同步的讀寫

標準庫有 `Read` 和 `Write`，Tokio 對應的是 `AsyncRead` 和 `AsyncWrite`。裡面的核心方法是 `poll_read` 和 `poll_write`，和我們自己寫的 `Read` 很像。

平常不會直接呼叫它們，而是用 `AsyncReadExt` 和 `AsyncWriteExt` 提供的方便方法：

```rust,editable
# extern crate tokio;
#
use tokio::io::{AsyncReadExt, AsyncWriteExt};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    // 在記憶體裡做出兩個相連的端點，用起來就像網路連線
    let (mut a, mut b) = tokio::io::duplex(64);

    a.write_all(b"hello world").await?; // 前面加 b，表示這是一排 bytes

    let mut first = [0; 5];
    b.read_exact(&mut first).await?; // 一定要剛好讀滿 5 個
    println!("{}", String::from_utf8_lossy(&first));

    let mut rest = [0; 64];
    let n = b.read(&mut rest).await?; // 讀到多少算多少
    println!("{:?}", String::from_utf8_lossy(&rest[..n]));
    Ok(())
}
```

- `read`：讀一次，回傳讀到幾個 bytes。**不保證讀滿**，回傳 0 表示結束了。
- `read_exact`：一直讀，直到讀滿為止。
- `write_all`：一直寫，直到全部寫完。

網路上的資料是一段一段送到的，對方一次送 100 個 bytes，你可能會分成 30 和 70 兩次收到。所以需要固定長度時，要用 `read_exact`。

### `drop` 就是取消

`Future` 要有人 `poll` 才會前進。如果不再 `poll` 它，直接把它丟掉呢？它就停在那裡，永遠不會繼續，也就是被**取消**了：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{sleep, timeout};

struct Desk;

impl Drop for Desk {
    fn drop(&mut self) {
        println!("把桌子收乾淨");
    }
}

async fn work() {
    let _desk = Desk;
    println!("開始工作");
    sleep(Duration::from_secs(10)).await;
    println!("工作完成"); // 不會執行到這裡
}

#[tokio::main]
async fn main() {
    match timeout(Duration::from_millis(200), work()).await {
        Ok(()) => println!("準時完成"),
        Err(_) => println!("等太久了，放棄"),
    }
}
```

`timeout` 會在時間到的時候，把裡面的 `Future` 丟掉。`work` 停在 `sleep` 那一行，後面不會再執行，但區域變數還是會正常 `drop`，該清理的都會清理。

這是非同步很方便的能力。執行緒做不到，你沒有辦法從外面安全地停止一條正在執行的執行緒。

注意，這裡丟掉的是 `Future`。第 21 集說過，丟掉 `tokio::spawn` 的 `JoinHandle` 不會取消工作。

### 取消在最壞的時機

取消只會發生在 `.await` 的地方，但**任何一個** `.await` 都有可能。想像 `read_exact` 要讀 100 個 bytes，已經讀到 30 個，這時候被取消了：

- 那 30 個 bytes 已經從連線拿出來，放進你的陣列，不會再送來第二次。
- 「讀到 30 個」這個進度存在 `read_exact` 的 `Future` 裡，也跟著一起消失了，所以你不知道陣列裡有幾個是有效的。

如果重新呼叫一次 `read_exact`，就會從第 31 個開始讀，整個內容都錯位了。

所以我們說 `read_exact` **不是 cancellation safe**（不能安全取消）。`write_all` 也一樣，不知道寫到哪裡了。相對地，`read` 是安全的：它要嘛讀到資料並告訴你，要嘛什麼都沒拿走。`mpsc` 的 `recv` 也是安全的。

不確定的話，Tokio 的文件裡會有一段「Cancel safety」說明。下一集的 `select!` 會經常取消別人，到時候就要特別留意。

## 重點整理

- `read` 不保證讀滿，需要固定長度時用 `read_exact`，全部寫完用 `write_all`。
- 丟掉一個 `Future` 就是取消它，區域變數會正常清理。
- 取消之後會遺失進度的操作，不是 cancellation safe，例如 `read_exact` 和 `write_all`。
