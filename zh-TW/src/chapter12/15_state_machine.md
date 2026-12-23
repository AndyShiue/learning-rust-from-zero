# `async fn` 背後的狀態機

## 本集目標

看看編譯器把 `async fn` 變成了什麼。

## 正文

還剩下一個謎：`async fn` 為什麼可以跑到一半離開，下次又從同一個地方繼續？

不是因為 `.await` 偷偷開了執行緒。答案是，編譯器把整個函數改寫成一個**狀態機**：一個記得「我做到哪裡了」的 `enum`。

```rust,ignore
async fn calculate(a: i32) -> i32 {
    Delay::new(Duration::from_millis(300)).await; // 停留點一
    let b = a + 1;
    Delay::new(Duration::from_millis(300)).await; // 停留點二
    b * 10
}
```

兩個 `.await`，把函數切成三段。函數可能停在哪些地方呢？

- 還沒開始，手上有 `a`。
- 停在第一個 `.await`，手上有 `a`，和還沒好的 `Delay`。
- 停在第二個 `.await`，手上有 `b`，和還沒好的 `Delay`。`a` 之後不會再用到了。
- 已經結束。

每一種情況要記住的東西都不同，這正是 `enum` 擅長的事。我們自己來寫寫看：

```rust
# use std::pin::Pin;
# use std::sync::Arc;
# use std::task::{Context, Poll, Wake, Waker};
# use std::thread::{self, Thread};
# use std::time::{Duration, Instant};
#
# struct Delay {
#     when: Instant,
#     started: bool,
# }
#
# impl Delay {
#     fn new(duration: Duration) -> Self {
#         Self { when: Instant::now() + duration, started: false }
#     }
# }
#
# impl Future for Delay {
#     type Output = ();
#
#     fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
#         let now = Instant::now();
#         if now >= self.when {
#             return Poll::Ready(());
#         }
#         if !self.started {
#             self.started = true;
#             let waker = cx.waker().clone();
#             let rest = self.when - now;
#             thread::spawn(move || {
#                 thread::sleep(rest);
#                 waker.wake();
#             });
#         }
#         Poll::Pending
#     }
# }
#
# struct ThreadWaker(Thread);
#
# impl Wake for ThreadWaker {
#     fn wake(self: Arc<Self>) {
#         self.0.unpark();
#     }
# }
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let waker = Waker::from(Arc::new(ThreadWaker(thread::current())));
#     let mut cx = Context::from_waker(&waker);
#
#     loop {
#         match future.as_mut().poll(&mut cx) {
#             Poll::Ready(value) => return value,
#             Poll::Pending => thread::park(),
#         }
#     }
# }
#
enum Calculate {
    Start { a: i32 },
    First { a: i32, delay: Delay },
    Second { b: i32, delay: Delay },
    Done,
}

impl Future for Calculate {
    type Output = i32;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<i32> {
        loop {
            match &mut *self {
                Calculate::Start { a } => {
                    let a = *a;
                    let delay = Delay::new(Duration::from_millis(300));
                    *self = Calculate::First { a, delay };
                }
                Calculate::First { a, delay } => {
                    if Pin::new(delay).poll(cx).is_pending() {
                        return Poll::Pending;
                    }
                    println!("過了第一個停留點");
                    let b = *a + 1;
                    let delay = Delay::new(Duration::from_millis(300));
                    *self = Calculate::Second { b, delay };
                }
                Calculate::Second { b, delay } => {
                    if Pin::new(delay).poll(cx).is_pending() {
                        return Poll::Pending;
                    }
                    println!("過了第二個停留點");
                    let result = *b * 10;
                    *self = Calculate::Done;
                    return Poll::Ready(result);
                }
                Calculate::Done => panic!("已經完成了，不能再 poll"),
            }
        }
    }
}

fn main() {
    println!("{}", block_on(Calculate::Start { a: 4 })); // 50
}
```

每次 `poll`，`match` 會直接跳到上次的狀態。裡面的 `Delay` 還沒好，就回傳 `Pending`；好了就換到下一個狀態，靠著 `loop` 繼續往下做。

（`&mut *self` 是從 `Pin` 裡面借出 `&mut Calculate`；`Pin::new(delay)` 則反過來，把 `&mut Delay` 包成 `poll` 需要的 `Pin<&mut Delay>`。普通的型別都可以這樣進出，第 18 集會說明為什麼。）

「從原地繼續」並沒有什麼魔法，只是把進度和變數存進 `enum` 而已。編譯器真正產生的東西細節不同，但想法就是這樣。

### 解釋了之前的現象

- **為什麼呼叫 `async fn` 不會執行？** 因為只是建立了 `Start` 這個狀態。
- **為什麼完成後再 `poll` 會 panic？** 因為已經沒有下一步可以走了。
- **為什麼比執行緒省資源？** 每條執行緒都要準備一整個 stack。狀態機只存「停留的時候還需要的變數」，常常只有幾十到幾千個 bytes。

### 跨過 `.await` 的變數

只有在 `.await` **之後還要用到**的變數，才需要存進狀態機。這件事之後會影響到很多地方，包括接下來的 `Pin`。

## 重點整理

- 編譯器把 `async fn` 變成狀態機，每個 `.await` 是一個可能停留的地方。
- 跨過 `.await` 的變數會存在狀態機裡。
- `poll` 就是從目前的狀態往下走，直到下一個停留點或結束。
