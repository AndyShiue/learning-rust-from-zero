# `spawn_blocking`

## 本集目標

避免卡住整個 runtime。

## 正文

### 一條鐵律

`async` 能照顧很多工作，是因為大家都會在 `.await` 的地方讓出執行緒。如果有人不讓呢？

```rust,editable
# extern crate tokio;
#
use std::time::Duration;

fn slow() -> i32 {
    std::thread::sleep(Duration::from_millis(500)); // 假裝是很久的計算
    42
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let beat = tokio::spawn(async {
        for i in 1..=5 {
            println!("心跳 {}", i);
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
    });

    tokio::time::sleep(Duration::from_millis(150)).await;
    println!("開始計算");
    println!("算好了：{}", slow());

    beat.await.expect("心跳停了");
}
```

計算的那半秒，心跳完全停止了。因為 `slow` 裡面沒有 `.await`，執行緒被它佔著不放。用很多條執行緒的話，症狀會比較輕，但只要同時有幾個這樣的工作，整個程式一樣會卡住。

所以鐵律是：**在 `async` 裡，不要長時間佔住執行緒**。會佔住的有：

- 很久的計算。
- `std::thread::sleep`，要改用 `tokio::time::sleep(...).await`。
- 標準庫的檔案和網路操作，要改用 `tokio::fs`、`tokio::net`。
- 沒有支援非同步的函式庫，例如某些資料庫的套件。

### 交給專門的執行緒

沒有非同步的版本，或就是需要算很久，就交給 `spawn_blocking`：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;

fn slow() -> i32 {
    std::thread::sleep(Duration::from_millis(500));
    42
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let beat = tokio::spawn(async {
        for i in 1..=5 {
            println!("心跳 {}", i);
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
    });

    tokio::time::sleep(Duration::from_millis(150)).await;
    println!("開始計算");
    let answer = tokio::task::spawn_blocking(slow).await.expect("計算失敗");
    println!("算好了：{}", answer);

    beat.await.expect("心跳停了");
}
```

Tokio 另外準備了一批**可以被卡住的執行緒**。`spawn_blocking` 把閉包交給它們，你只要 `.await` 結果，心跳就不會中斷。

### 為什麼不用 `std::thread::spawn`？

也可以開執行緒，但拿結果的時候，`join()` 會停下來等，又卡住了。`spawn_blocking` 的結果可以 `.await`，它已經幫你接好 `Waker`。

不過，如果是**從頭到尾都在跑**的工作，例如一個永遠不結束的迴圈，就應該用 `std::thread::spawn`。`spawn_blocking` 的執行緒數量有上限，一直佔著不還，別人就沒得用了。

## 重點整理

- 在 `async` 裡，不要長時間佔住執行緒。
- 很久的計算，或沒有非同步版本的操作，交給 `spawn_blocking`。
- 永遠不會結束的工作，用 `std::thread::spawn`。
