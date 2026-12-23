# 用 `.await` 等待 `Delay`

## 本集目標

觀察 `async` 的程式怎麼暫停，又怎麼從原地繼續。

## 正文

自己寫的 `Delay`，也可以直接 `.await`：

```rust
# use std::pin::Pin;
# use std::task::{Context, Poll, Waker};
# use std::time::{Duration, Instant};
#
# struct Delay {
#     when: Instant,
# }
#
# impl Delay {
#     fn new(duration: Duration) -> Self {
#         Self { when: Instant::now() + duration }
#     }
# }
#
# impl Future for Delay {
#     type Output = ();
#
#     fn poll(self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
#         if Instant::now() >= self.when {
#             Poll::Ready(())
#         } else {
#             Poll::Pending
#         }
#     }
# }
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
async fn cook() {
    println!("放水");
    Delay::new(Duration::from_millis(500)).await;
    println!("水滾了，下麵");
    Delay::new(Duration::from_millis(500)).await;
    println!("麵好了");
}

fn main() {
    block_on(cook());
}
```

（`Delay` 和 `block_on` 與上一集相同，只是藏起來了。）

### 發生了什麼事？

`block_on` 不斷地 `poll` 這個 `cook()`：

1. **第一次 `poll`**：從頭開始，印出「放水」，遇到第一個 `.await`。`Delay` 說 `Pending`，所以 `cook` 也回傳 `Pending`。
2. **之後很多次 `poll`**：直接回到第一個 `.await`，再問一次 `Delay`。還是 `Pending`。**「放水」不會再印一次。**
3. **半秒後的某次 `poll`**：`Delay` 說 `Ready`，於是繼續往下，印出「水滾了」，走到第二個 `.await`，又是 `Pending`。
4. 以此類推，直到最後一行，`cook` 回傳 `Ready(())`。

所以 `.await` 大約是這個意思：

```ignore
問問看裡面的 Future 好了沒
    好了 → 拿到值，繼續往下
    還沒 → 我也回傳 Pending，下次從這裡繼續
```

普通的函數，一呼叫就會跑到結束。`async fn` 可以**跑到一半先離開，下次再從離開的地方繼續**，而且變數都還在。這是怎麼做到的？第 15 集會把它拆開來看。

### 一個等完，才等下一個

上面總共花了 1 秒：先等 0.5 秒，再等 0.5 秒。`.await` 照著順序執行，**不會自動同時進行**。這是新手很容易誤會的地方：用了 `async`，不代表所有東西都會一起跑。

想要一起等，要特別說明。下一集就來做這件事。

## 重點整理

- 遇到還沒好的 `.await`，整個 `Future` 會回傳 `Pending`，下次從同一個地方繼續。
- 變數和進度都會保留下來。
- 連續的 `.await` 是一個一個等，不會自動並行。
