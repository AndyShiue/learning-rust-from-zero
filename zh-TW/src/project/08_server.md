# 步驟 8：讓很多人一起用

最後一個需求：家裡每個人都要能用自己的電腦記帳。

你可能會覺得這要大改。但是看看 `App::handle`：收下一行文字，回傳一段文字。它從頭到尾都不知道文字是從鍵盤來的，還是從網路來的。所以我們**一行舊的程式碼都不用改**，只要多寫一個新的入口：

```bash
cargo add tokio --features full
```

```rust,ignore
// src/bin/server.rs
use bookkeeping::app::App;
use bookkeeping::storage::FileStorage;
use std::error::Error;
use std::io;
use std::sync::{Arc, Mutex};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};
use tokio::task::spawn_blocking;

type SharedApp = Arc<Mutex<App<FileStorage>>>;

async fn serve(socket: TcpStream, app: SharedApp) -> io::Result<()> {
    let (reader, mut writer) = socket.into_split();
    let mut lines = BufReader::new(reader).lines();

    while let Some(line) = lines.next_line().await? {
        let app = Arc::clone(&app);
        // 會讀寫檔案，所以交給可以被卡住的執行緒
        let reply = spawn_blocking(move || {
            let mut app = app.lock().expect("鎖壞了");
            match app.handle(&line) {
                Ok(reply) => reply,
                Err(e) => format!("錯誤：{}", e),
            }
        })
        .await
        .map_err(io::Error::other)?;

        writer.write_all(format!("{}\n", reply).as_bytes()).await?;
    }
    Ok(())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    let app = Arc::new(Mutex::new(App::open(FileStorage::new("帳本.txt"))?));
    let listener = TcpListener::bind("127.0.0.1:7878").await?;
    println!("在 127.0.0.1:7878 等待連線");

    loop {
        let (socket, _) = listener.accept().await?;
        let app = Arc::clone(&app);
        tokio::spawn(async move {
            if let Err(e) = serve(socket, app).await {
                eprintln!("連線出錯：{}", e);
            }
        });
    }
}
```

再寫一個小小的客戶端，把鍵盤的輸入送過去，把收到的東西印出來：

```rust,ignore
// src/bin/client.rs
use std::io::{self, Write};
use std::net::TcpStream;
use std::thread;

fn main() -> io::Result<()> {
    let mut socket = TcpStream::connect("127.0.0.1:7878")?;
    let mut incoming = socket.try_clone()?;
    thread::spawn(move || io::copy(&mut incoming, &mut io::stdout()));

    for line in io::stdin().lines() {
        writeln!(socket, "{}", line?)?;
    }
    Ok(())
}
```

`src/bin/` 裡的每個檔案都會變成一個獨立的程式。先在一個終端機啟動伺服器，再打開好幾個終端機執行客戶端：

```bash
cargo run --bin server
```

```bash
cargo run --bin client
```

原本的版本還在，因為現在有好幾個程式，要改成用 `cargo run --bin bookkeeping` 執行。

`127.0.0.1` 只接受同一台電腦的連線。真的要讓別台電腦使用，還需要處理登入、加密，以及限制每個人能送多少資料，千萬不要直接放到網路上。

## 這一步的想法

**早期的一個小決定，現在有了回報。** 步驟 4 讓 `execute` 回傳 `String`，而不是直接印出來。如果當時寫了 `println!`，現在就得把每個地方都找出來修改。

**核心還是普通的程式。** 只有最外面的 `server.rs` 用到 `async`。帳本、指令、儲存全部都是一般的函數，一樣好懂，一樣好測試。

**整個專案的形狀**是這樣的：

```ignore
  main.rs       server.rs     怎麼和外面溝通
     |              |
     +------+-------+
            v
         app.rs               把規則接起來
            |
     +------+-------+
     |              v
     |          storage.rs    儲存：檔案裡就是一行行的指令
     |              |
     +------+-------+
            v
       command.rs             看懂並執行指令
            |
            v
        ledger.rs             核心：什麼是一本帳
```

箭頭的意思是「會用到」，而且全部往下。越上面的越常改變，越下面的越穩定。這不是一開始就畫好的圖，而是每次遇到新的需求時，把東西放到比較適合的地方，慢慢長出來的樣子。

到這裡，專案就結束了。你可以繼續替它加上刪除、日期、每月預算，或是乾脆換成一個你自己想做的題目。
