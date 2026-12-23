# `Stream`

## 本集目標

認識非同步版的迭代器。

## 正文

`Iterator` 一次給一個值。如果下一個值要**等一下才會有**，例如聊天室的訊息，就需要非同步的版本，叫做 **`Stream`**。

| | `Iterator` | `Stream` |
|---|---|---|
| 核心方法 | `next(&mut self) -> Option<Item>` | `poll_next(...) -> Poll<Option<Item>>` |
| 拿下一個 | `iter.next()` | `stream.next().await` |
| 結束 | `None` | `None` |

`Stream` 目前還不在標準庫裡，要加上另外的 `crate`：

```bash
cargo add tokio-stream
```

名稱裡有 `-`，在程式碼中要寫成底線 `tokio_stream`。

```rust,editable
# extern crate tokio;
# extern crate tokio_stream;
#
use std::pin::pin;
use std::time::Duration;
use tokio_stream::StreamExt;

#[tokio::main]
async fn main() {
    let numbers = tokio_stream::iter(1..=6)
        .filter(|n| n % 2 == 0)
        .map(|n| n * 10)
        .throttle(Duration::from_millis(200)); // 每個之間至少隔 200 毫秒

    let mut numbers = pin!(numbers);
    while let Some(n) = numbers.next().await {
        println!("{}", n);
    }
}
```

`filter`、`map` 這些都和第 6 章第 14 集學過的一樣，由 `StreamExt` 這個 `trait` 提供。`throttle` 則是只有非同步才有的功能。

因為有些 `Stream` 不是 `Unpin`，要先用 `pin!` 固定才能呼叫 `next`。如果編譯器抱怨某個 `Stream` 不是 `Unpin`，加上這一行就可以了。

### 不能用 `for`

`for` 迴圈只認得 `Iterator`，裡面沒有地方可以 `.await`，所以要用 `while let`。

### channel 也可以變成 `Stream`

`tokio_stream::wrappers` 裡有很多包裝，可以把 channel、計時器等東西變成 `Stream`，再用 `map`、`filter` 處理：

```rust,editable
# extern crate tokio;
# extern crate tokio_stream;
#
use tokio::sync::mpsc;
use tokio_stream::StreamExt;
use tokio_stream::wrappers::ReceiverStream;

#[tokio::main]
async fn main() {
    let (tx, rx) = mpsc::channel(8);
    tokio::spawn(async move {
        for word in ["hello", "", "async"] {
            let _ = tx.send(word).await;
        }
    });

    let mut words = ReceiverStream::new(rx).filter(|w| !w.is_empty());
    while let Some(word) = words.next().await {
        println!("{}", word);
    }
}
```

## 重點整理

- `Stream` 是非同步版的 `Iterator`，用 `next().await` 拿下一個值。
- 用 `while let Some(x) = stream.next().await` 走訪。
- 它不在標準庫，可以使用 `tokio-stream`。
