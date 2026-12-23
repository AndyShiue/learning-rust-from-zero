# 手寫一個 `Delay` `Future`

## 本集目標

自己實作 `Future`，做一個會等待的計時器。

## 正文

真正的程式等的是網路，但網路比較複雜。先用時間代替：「過了 1 秒才算好」。

```rust,editable
use std::pin::Pin;
use std::task::{Context, Poll, Waker};
use std::time::{Duration, Instant};

struct Delay {
    when: Instant, // 什麼時候算好
}

impl Delay {
    fn new(duration: Duration) -> Self {
        Self { when: Instant::now() + duration }
    }
}

impl Future for Delay {
    type Output = ();

    fn poll(self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
        if Instant::now() >= self.when {
            Poll::Ready(())
        } else {
            Poll::Pending
        }
    }
}

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);
    let mut cx = Context::from_waker(Waker::noop());
    let mut times = 0;

    loop {
        times += 1;
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
            println!("總共問了 {} 次", times);
            return value;
        }
    }
}

fn main() {
    println!("開始");
    block_on(Delay::new(Duration::from_millis(100)));
    println!("時間到");
}
```

`Instant` 是一個時間點，`Instant::now()` 是現在。

`poll` 做的事很單純：看看時間到了沒。它**不會停下來等**，只會立刻回答「好了」或「還沒」。這是所有 `Future` 都要遵守的原則：**`poll` 要趕快回來**。如果在裡面 `thread::sleep`，整個 executor 就會被卡住，其他工作都不能前進。

### 兩個問題

看看它問了幾次，可能是幾百萬次。就像有個小孩一直問：「到了沒？到了沒？到了沒？」這一條執行緒全速空轉，什麼有用的事都沒做。

另一個問題是，`Delay` 從來沒有理會 `cx`。它沒有告訴任何人「我好了的時候要通知誰」。現在剛好沒事，因為 executor 會一直問。如果 executor 選擇先去睡覺，它就永遠醒不過來。

這兩個問題要一起解決，再等三集就會處理。在那之前，先看看這個簡單的版本能做到什麼。

## 重點整理

- 實作 `Future` 就是寫出 `poll`：好了回傳 `Ready`，還沒回傳 `Pending`。
- `poll` 不能停下來等，要立刻回答。
- 目前的 executor 一直空轉，很浪費。
