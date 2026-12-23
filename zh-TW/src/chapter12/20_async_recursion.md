# `async` 遞迴

## 本集目標

讓 `async fn` 可以呼叫自己。

## 正文

普通的函數可以遞迴，`async fn` 直接寫卻會失敗：

```rust,compile_fail
async fn countdown(n: u32) {
    if n > 0 {
        println!("{}", n);
        countdown(n - 1).await; // 錯誤
    }
}

fn main() {}
```

### 大小算不出來

學過狀態機，就能看出原因。`countdown` 停在 `.await` 的時候，要把裡面的 `Future` 存起來：

```rust,ignore
enum Countdown {
    Start { n: u32 },
    Waiting { inner: Countdown }, // 自己裡面有一個自己
    Done,
}
```

自己裡面有自己，裡面又有自己……編譯器算不出它有多大。

就算程式執行時一定會停下來，也沒有用。型別的大小在編譯時期就要決定，那時候還不知道會遞迴幾層。

這個問題，我們在第 5 章第 28 集就見過了，解法也一樣：放一個 `Box`，讓裡面只存指標。

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
async fn countdown(n: u32) {
    if n > 0 {
        println!("{}", n);
        Box::pin(countdown(n - 1)).await;
    }
}

fn main() {
    block_on(countdown(3));
}
```

### 為什麼是 `Box::pin`，不是 `Box::new`？

`.await` 需要一個固定好的 `Future`。`Box::new` 得到的 `Box<F>`，只有在 `F` 是 `Unpin` 時才能 `.await`，而 `async fn` 的 `Future` 不是。`Pin<Box<F>>` 就沒有這個問題。

每一層遞迴都會申請一塊記憶體。如果能改成迴圈，通常會更好。

---

底層的部分到這裡結束了。你已經看過 `Future`、executor、`Waker`、`Task`、reactor、狀態機和 `Pin`。接下來回到 Tokio，學習真正會每天使用的工具，會輕鬆很多。

## 重點整理

- `async fn` 直接遞迴會編譯失敗，因為狀態機的大小算不出來。
- 用 `Box::pin(自己(...)).await` 解決。
