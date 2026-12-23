# `async` 的 `Mutex`、`RwLock` 與 `Notify`

## 本集目標

知道非同步的程式該用哪一種鎖。

## 正文

### 帶著鎖跨過 `.await`

```rust,compile_fail
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));

    let handle = tokio::spawn(async move {
        let mut guard = total.lock().expect("鎖壞了");
        tokio::time::sleep(Duration::from_millis(10)).await; // 還拿著鎖
        *guard += 1;
    });
    handle.await.expect("工作失敗");
}
```

標準庫的 `MutexGuard` 不是 `Send`，因為有些作業系統規定，哪條執行緒上的鎖，就要由哪條執行緒解開。（它倒是可以有 `Sync`：大家一起看沒問題，但不能交出去。這就是第 10 章第 3 集說的例外。）它跨過了 `.await`，所以整個 `Future` 都不是 `Send`，不能交給 `spawn`。（`RwLock` 的 guard 也一樣。）

編譯器其實幫了大忙。拿著鎖去等待，代表在這段時間，所有需要這個鎖的人都得陪你一起等。

### 通常的解法：早點放開

先把需要的事做完，放開鎖，再去等：

```rust,editable
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));
    let shared = Arc::clone(&total);

    let handle = tokio::spawn(async move {
        {
            let mut guard = shared.lock().expect("鎖壞了");
            *guard += 1;
        } // 在這裡放開
        tokio::time::sleep(Duration::from_millis(10)).await;
    });

    handle.await.expect("工作失敗");
    println!("{}", total.lock().expect("鎖壞了"));
}
```

所以，**在 `async` 裡使用標準庫的 `Mutex` 完全沒有問題**，只要拿著的時間很短，而且不跨過 `.await`。

### 真的需要的話

有時候確實要拿著鎖做非同步的事，例如鎖保護的是一條連線，送出請求到收到回應之間，不能讓別人插隊。這時候才使用 `tokio::sync::Mutex`：

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let total = Arc::new(Mutex::new(0));
    let shared = Arc::clone(&total);

    let handle = tokio::spawn(async move {
        let mut guard = shared.lock().await; // 等鎖的時候會讓出執行緒
        tokio::time::sleep(Duration::from_millis(10)).await;
        *guard += 1;
    });

    handle.await.expect("工作失敗");
    println!("{}", *total.lock().await);
}
```

它的 `lock()` 要 `.await`，沒有 poisoning，所以不會回傳 `Result`。代價是比標準庫的慢。`tokio::sync::RwLock` 也是一樣的道理，用 `read().await` 和 `write().await`。

如果發現自己很需要非同步的鎖，也可以考慮第 25 集說的 actor：讓一個 `Task` 專門管理那條連線。

### `Notify`：只是叫醒

有時候不需要傳資料，只想說一聲「有事情發生了」：

```rust,editable
# extern crate tokio;
#
use std::sync::Arc;
use tokio::sync::Notify;

#[tokio::main]
async fn main() {
    let bell = Arc::new(Notify::new());
    let shared = Arc::clone(&bell);

    let waiter = tokio::spawn(async move {
        shared.notified().await;
        println!("聽到鈴聲了");
    });

    println!("按下門鈴");
    bell.notify_one();
    waiter.await.expect("工作失敗");
}
```

如果按鈴的時候還沒有人在等，`Notify` 會記住，下一個來等的人會立刻通過。但它**最多只記住一次**，按十次也一樣。所以它不能用來計算數量，只能表示「去看看有什麼變化」。

通常會把真正的資料放在 `Mutex` 裡，改完之後 `notify_one()`。如果想把最新的內容一起送過去，用 `watch` 更方便。

## 重點整理

- 標準庫的 guard 不能跨過 `.await`，通常早點放開就好。
- 需要拿著鎖等待時，才用 `tokio::sync::Mutex`。
- `Notify` 只負責叫醒，不帶資料，最多記住一次。
