# `mio`

## 本集目標

用一條執行緒，同時等待很多個連線。

## 正文

### 需要一個看門的人

到目前為止，我們每等一件事，就開一條執行緒專門等它。現在要換掉這個部分。

一個 runtime 裡面有兩個角色：

- **executor**：從 ready queue 拿出 `Task` 來 `poll`。它不知道外面發生了什麼事。
- **reactor**：盯著外面的事件，例如網路有沒有資料進來。有動靜，就 `wake` 對應的 `Task`。

作業系統本來就有這種功能：把一大堆連線交給它，然後說「**任何一個有動靜就叫醒我**」。每種系統的做法都不一樣，`mio` 這個 `crate` 把它們包裝成同樣的介面。Tokio 底下用的也是它。

```bash
cargo add mio --features os-poll,net
```

### 兩扇門，一個人看

```rust,editable
# extern crate mio;
#
use mio::net::TcpListener;
use mio::{Events, Interest, Poll, Token};
use std::io::ErrorKind;
use std::thread;
use std::time::Duration;

fn main() -> std::io::Result<()> {
    let mut poll = Poll::new()?;
    let mut events = Events::with_capacity(16);

    // 號碼寫 0，表示請系統挑一個沒人用的
    let any = "127.0.0.1:0".parse().expect("位址寫錯了");
    let mut front = TcpListener::bind(any)?;
    let mut back = TcpListener::bind(any)?;

    // 登記：請幫我看著這兩扇門
    poll.registry().register(&mut front, Token(0), Interest::READABLE)?;
    poll.registry().register(&mut back, Token(1), Interest::READABLE)?;

    // 另一條執行緒假裝是客人，先走後門，再走前門
    let doors = [back.local_addr()?, front.local_addr()?];
    thread::spawn(move || {
        for addr in doors {
            thread::sleep(Duration::from_millis(300));
            let _ = std::net::TcpStream::connect(addr);
        }
    });

    let mut guests = 0;
    while guests < 2 {
        println!("睡覺，等事件……");
        poll.poll(&mut events, None)?; // 只有這裡會停下來等

        for event in &events {
            let (name, listener) = match event.token() {
                Token(0) => ("前門", &front),
                _ => ("後門", &back),
            };
            match listener.accept() {
                Ok(_) => {
                    println!("有人從{}進來", name);
                    guests += 1;
                }
                Err(e) if e.kind() == ErrorKind::WouldBlock => {} // 白跑一趟
                Err(e) => return Err(e),
            }
        }
    }
    Ok(())
}
```

- **`Poll`**：可以睡在上面等事件的地方。（和 `Future` 用的 `Poll` 只是剛好同名。）
- **`Token`**：名牌。登記時貼上一個號碼，有事件時會把號碼還給你，你就知道是誰有動靜。
- **`Interest::READABLE`**：我關心的是「有東西可以讀」。對 `TcpListener` 來說，就是有人連進來。送資料時，對方來不及收也要等，那時候要關心的是 `Interest::WRITABLE`，也就是「可以寫了」。
- **`None`**：沒有時間限制，一直等到有事件為止。

不管登記了兩個還是一萬個，都只有一條執行緒睡在 `poll` 上。

### `WouldBlock` 是什麼？

標準庫的 `accept` 會停下來，等到有人為止。`mio` 的版本是**非阻塞**的：沒有人就立刻回傳 `WouldBlock` 錯誤，意思是「現在做的話就得等」。

事件只是提示「現在去試試看，很可能會成功」，偶爾也會白跑一趟。所以遇到 `WouldBlock` 不是壞掉，回去繼續等就好。

是不是很眼熟？「還沒好，晚點再來」，這就是 `Pending` 的意思。下一集就把它們接起來。

`mio` 本身並不是非同步的 runtime，它沒有 `Future`，也沒有 `.await`，只負責通知事件。

## 重點整理

- executor 負責 `poll`，reactor 負責等待外面的事件。
- `mio` 讓一條執行緒可以同時等很多個來源，用 `Token` 分辨是誰。
- 非阻塞的操作還不能做時，會立刻回傳 `WouldBlock`。
