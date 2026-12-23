# 用 `Thread` 與 `Waker` 喚醒 executor

## 本集目標

讓 executor 沒事做的時候可以睡覺，該做事時再被叫醒。

## 正文

現在來解決「到了沒？到了沒？」的問題。比較好的方式是：「**到了再叫我**。」

這就是 `Context` 裡面的 **`Waker`**。約定是這樣的：

- executor 呼叫 `poll` 時，把一個 `Waker` 放在 `cx` 裡交給你。
- 你要回傳 `Pending` 的話，必須先安排好：等時機到了，**有人會呼叫 `waker.wake()`**。
- executor 收到通知，再來 `poll` 一次。

### 會睡覺的 executor

標準庫讓執行緒可以睡覺，直到被叫醒：`thread::park()` 睡覺，`某條執行緒.unpark()` 叫醒它。所以「通知」就是 `unpark`：

```rust,ignore
struct ThreadWaker(Thread); // 要叫醒哪一條執行緒

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}
```

實作 `Wake` 這個 `trait`，再包成 `Arc`，就能轉換成 `Waker`。

### 會通知的 `Delay`

`Delay` 需要有人在時間到的時候呼叫 `wake`。最簡單的方法，是開一條執行緒幫它計時：

```rust,editable
use std::pin::Pin;
use std::sync::Arc;
use std::task::{Context, Poll, Wake, Waker};
use std::thread::{self, Thread};
use std::time::{Duration, Instant};

struct ThreadWaker(Thread);

impl Wake for ThreadWaker {
    fn wake(self: Arc<Self>) {
        self.0.unpark();
    }
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);
    let waker = Waker::from(Arc::new(ThreadWaker(thread::current()))); // 要叫醒的是目前這一條
    let mut cx = Context::from_waker(&waker);

    loop {
        println!("（poll 一次）");
        match future.as_mut().poll(&mut cx) {
            Poll::Ready(value) => return value,
            Poll::Pending => thread::park(), // 睡覺，等人叫醒
        }
    }
}

struct Delay {
    when: Instant,
    started: bool, // 計時的執行緒開了沒
}

impl Delay {
    fn new(duration: Duration) -> Self {
        Self { when: Instant::now() + duration, started: false }
    }
}

impl Future for Delay {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<()> {
        let now = Instant::now();
        if now >= self.when {
            return Poll::Ready(());
        }
        if !self.started {
            self.started = true;
            let waker = cx.waker().clone();
            let rest = self.when - now;
            thread::spawn(move || {
                thread::sleep(rest);
                waker.wake(); // 時間到，通知
            });
        }
        Poll::Pending
    }
}

fn main() {
    block_on(async {
        Delay::new(Duration::from_millis(500)).await;
        println!("第一個好了");
        Delay::new(Duration::from_millis(500)).await;
        println!("第二個好了");
    });
}
```

`poll` 從幾百萬次，變成大約三次。沒事的時候，這條執行緒真的在睡覺，完全不消耗處理器。

### 如果先叫醒，才睡著呢？

萬一 `wake` 剛好發生在回傳 `Pending` 之後、`park` 之前，會不會叫了沒人聽到，然後就永遠睡下去？

不會。`unpark` 會留下一張「通行證」。`park` 看到有通行證，就會直接拿走，不睡覺。所以順序顛倒也沒關係。

另外，`park` 偶爾也會自己醒來。沒關係，我們的迴圈會再問一次，還沒好就繼續睡。多 `poll` 幾次永遠是安全的，只是浪費一點力氣。

### 兩條規則

寫 `Future` 的人和寫 executor 的人，要共同遵守：

1. **回傳 `Pending` 之前，一定要安排好會有人呼叫 `wake`。** 忘記的話，程式就會永遠卡住，而且沒有任何錯誤訊息。如果每次 `poll` 給的 `Waker` 不一樣，要使用**最新**的那一個。
2. **回傳 `Ready` 之後，不能再 `poll`。**

我們的 `Delay` 其實偷懶了：它只記得第一次拿到的 `Waker`。現在的 executor 每次都給同樣的，所以沒有問題。正式的程式每次 `poll` 都要更新，第 14 集會這樣做。

### 還有一個浪費

每個 `Delay` 都開一條執行緒來計時，等一萬個就要一萬條，那不就又回到原點了？沒錯，這只是暫時的做法。之後會用**一條**執行緒，同時看管所有的等待。

## 重點整理

- `Waker` 是通知的工具，呼叫 `wake()` 表示「可以再來 `poll` 了」。
- executor 收到 `Pending` 就用 `park` 睡覺，被 `unpark` 叫醒再繼續。
- 回傳 `Pending` 之前，一定要安排好誰會呼叫最新的 `Waker`。
