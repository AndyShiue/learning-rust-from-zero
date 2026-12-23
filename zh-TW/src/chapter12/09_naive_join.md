# 手寫 join

## 本集目標

讓很多個 `Future` 一起前進。

## 正文

既然每個 `Future` 被 `poll` 時都會立刻回來，那就可以輪流 `poll` 每一個。我們寫一個 `JoinAll`，它自己也是 `Future`，裡面裝著很多個 `Future`：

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
type BoxFuture = Pin<Box<dyn Future<Output = ()>>>;

struct JoinAll {
    futures: Vec<Option<BoxFuture>>, // 完成的會變成 None
}

impl Future for JoinAll {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
        let mut all_done = true;

        for slot in &mut self.futures {
            if let Some(future) = slot {
                if future.as_mut().poll(cx).is_ready() {
                    *slot = None; // 完成了，不能再 poll
                } else {
                    all_done = false;
                }
            }
        }

        if all_done { Poll::Ready(()) } else { Poll::Pending }
    }
}

async fn cook(name: &str, millis: u64) {
    println!("{}：開始", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}：一半", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}：完成", name);
}

fn main() {
    let start = Instant::now();

    block_on(JoinAll {
        futures: vec![
            Some(Box::pin(cook("煮飯", 300))),
            Some(Box::pin(cook("煎蛋", 100))),
            Some(Box::pin(cook("燙青菜", 200))),
        ],
    });

    println!("總共花了 {} 毫秒", start.elapsed().as_millis());
}
```

一個一個等，要 600 + 200 + 400 = 1200 毫秒。現在大約 600 毫秒就完成了，也就是最慢的那一個。而且全部都在**同一條執行緒**上。

（`is_ready()` 檢查 `Poll` 是不是 `Ready`，`is_pending()` 則相反。`start.elapsed()` 是從 `start` 到現在過了多久。）

### 看懂型別

- 每個 `async fn` 產生的 `Future` 都是不同的型別，要放進同一個 `Vec`，就用第 11 章第 1 集的 `dyn`。
- `Pin<Box<dyn Future<Output = ()>>>` 看起來很長，由內往外讀：某個完成時給出 `()` 的 `Future`，放在 `Box` 裡，並且用 `Pin` 固定住。這是非同步的程式裡很常見的型別。

### 為什麼要用 `Option`？

`Future` 有一條規則：**回傳 `Ready` 之後，就不能再 `poll` 它**。就像已經交出去的東西，不能再交一次，有些 `Future` 會直接 panic。所以完成的就換成 `None`，順便把它清理掉。

### 組合的力量

`JoinAll` 完全不知道裡面在等什麼，也不知道會等幾次。它只會問：「好了沒？」而 `JoinAll` 自己也是 `Future`，所以可以再放進別的 `Future` 裡，或是直接 `.await`。所有非同步的工具，都是這樣一層一層組合起來的。

## 重點整理

- 輪流 `poll` 很多個 `Future`，就能讓它們一起前進，一條執行緒也可以。
- `Pin<Box<dyn Future<Output = T>>>` 可以裝下任何產生 `T` 的 `Future`。
- 回傳 `Ready` 之後不能再 `poll`。
