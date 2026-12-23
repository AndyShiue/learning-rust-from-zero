# 測試 `async` 程式

## 本集目標

替非同步的程式寫測試，而且不用真的等。

## 正文

### `#[tokio::test]`

普通的 `#[test]` 不能放在 `async fn` 上，因為沒有人執行它。改用 `#[tokio::test]`，它會準備好 runtime：

```rust
# extern crate tokio;
#
async fn add_slowly(a: i32, b: i32) -> i32 {
    tokio::time::sleep(std::time::Duration::from_millis(10)).await;
    a + b
}

#[tokio::test]
async fn adds_two_numbers() {
    assert_eq!(add_slowly(1, 2).await, 3);
}
#
# fn main() {}
```

其他都和第 7 章第 6 集學過的一樣，用 `cargo test` 執行。

### 不想真的等

假設有一個功能「失敗後等 30 秒再試一次」。測試它，難道要等 30 秒嗎？而且真實的時間不太可靠，電腦忙的時候，測試可能會莫名其妙地失敗。

Tokio 可以讓時間**暫停**，使用假的時鐘。先開啟這個功能：

```bash
cargo add tokio --dev --features full,test-util
```

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{Instant, sleep, timeout};

async fn retry_later() -> &'static str {
    sleep(Duration::from_secs(30)).await;
    "第二次成功了"
}

#[tokio::test(start_paused = true)]
async fn waits_before_retry() {
    let start = Instant::now();
    assert_eq!(retry_later().await, "第二次成功了");
    assert_eq!(start.elapsed(), Duration::from_secs(30));
}

#[tokio::test(start_paused = true)]
async fn gives_up_after_ten_seconds() {
    let result = timeout(Duration::from_secs(10), retry_later()).await;
    assert!(result.is_err());
}
#
# fn main() {}
```

兩個測試都瞬間完成。

時間暫停之後，如果所有的 `Task` 都在等計時器，沒有別的事可以做，Tokio 就會**自動把時鐘快轉**到下一個計時器到期的時候。所以程式以為真的過了 30 秒，而且每次的結果都一模一樣。

要注意使用的是 `tokio::time::Instant`。標準庫的 `Instant` 看的是真正的時間，不會受到影響。

### 自己控制時鐘

也可以手動操作：`tokio::time::pause()` 暫停，`tokio::time::advance(時間).await` 往前快轉一段：

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{self, Instant};

#[tokio::test]
async fn moves_the_clock() {
    time::pause();
    let start = Instant::now();
    time::advance(Duration::from_secs(3600)).await;
    assert_eq!(start.elapsed(), Duration::from_secs(3600));
}
#
# fn main() {}
```

## 重點整理

- 用 `#[tokio::test]` 測試 `async` 的程式。
- `start_paused = true` 會使用假的時鐘，等待會自動快轉，不用真的等。
- 需要 Tokio 的 `test-util` 功能，並使用 `tokio::time::Instant`。
