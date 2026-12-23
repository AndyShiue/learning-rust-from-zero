# 第一個 `async` 程式

## 本集目標

先看一個真正的非同步程式長什麼樣子。

## 正文

我們來寫一個小小的網頁**伺服器**，也就是一直等著別人連進來，再給出回應的程式。每次有人打開網頁，就告訴他是第幾位訪客。

先建立專案，加入 **Tokio** 這個 `crate`：

```bash
cargo add tokio --features full
```

```rust,no_run
# extern crate tokio;
#
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};

async fn serve(mut socket: TcpStream, n: u64) -> std::io::Result<()> {
    let (reader, mut writer) = socket.split();

    // 瀏覽器會先送來好幾行的請求，最後以一行空白結束
    let mut lines = BufReader::new(reader).lines();
    loop {
        match lines.next_line().await? {
            Some(line) if line.is_empty() => break,
            Some(_) => {}
            None => return Ok(()), // 對方提早關掉了
        }
    }

    let body = format!("你是第 {} 位訪客！", n);
    let response = format!(
        "HTTP/1.1 200 OK\r\n\
         Content-Type: text/plain; charset=utf-8\r\n\
         Content-Length: {}\r\n\
         Connection: close\r\n\r\n{}",
        body.len(),
        body
    );
    writer.write_all(response.as_bytes()).await
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let count = Arc::new(AtomicU64::new(0));
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    println!("請用瀏覽器打開 http://127.0.0.1:8080");

    loop {
        let (socket, _) = listener.accept().await?;
        let count = Arc::clone(&count);

        tokio::spawn(async move {
            let n = count.fetch_add(1, Ordering::Relaxed) + 1;
            if let Err(e) = serve(socket, n).await {
                eprintln!("連線出錯：{}", e);
            }
        });
    }
}
```

這個程式要在自己的電腦上執行，再用瀏覽器打開網址。重新整理幾次，數字就會增加。（瀏覽器可能會順便索取網頁的小圖示，所以有時候一次加 2。）要結束就在終端機按 Ctrl+C。

### 大部分都看得懂

- `bind`：佔用 8080 這個號碼，等別人來連線。
- `accept`：等到有人連進來，得到一條連線 `socket`。
- `serve`：讀完對方的請求，再把回應寫回去。那幾行奇怪的文字，是瀏覽器規定的格式。
- `Arc` 和 `AtomicU64`：第 10 章第 7 集學過的共享計數器。

新的只有四樣東西：

- **`async fn`**：這是一個非同步的函數。
- **`.await`**：這裡可能要等。等的時候，讓別人先做事。
- **`tokio::spawn`**：把一件工作丟到背景。所以處理一個客人時，還是可以繼續 `accept` 下一個。
- **`#[tokio::main]`**：讓 `main` 可以是 `async fn`。

看起來和平常的程式很像，只是在需要等待的地方多了 `.await`。`accept` 要等客人、`next_line` 要等資料送過來、`write_all` 要等資料送出去。

### 「非同步」是什麼意思？

**同步**（synchronous）是做完一件，才做下一件。需要等的時候，就站在原地等。前面寫的程式都是這樣。

**非同步**（asynchronous）是先把事情交代出去，等待的時候去做別的，等結果好了再回來接著處理。

### Tokio 是什麼？

執行非同步的程式，需要有人負責安排：誰在等、誰可以繼續。這個角色叫做 **runtime**（執行環境）。

Rust 標準庫只規定了非同步的「介面」，沒有附上 runtime，讓大家依照需求選擇。伺服器和小小的晶片，需要的東西很不一樣。Tokio 是最多人使用的 runtime。

## 重點整理

- `async fn` 是非同步函數，`.await` 表示「在這裡等，但讓別人先做事」。
- `tokio::spawn` 把工作放到背景執行。
- 標準庫沒有附上 runtime，最常用的是 Tokio，用 `#[tokio::main]` 啟動。
