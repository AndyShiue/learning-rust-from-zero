# `spawn` 與 `JoinHandle`

## 本集目標

拿到背景工作的結果。

## 正文

上一集的 `spawn` 只能丟出去，拿不到結果。`tokio::spawn` 會給你一個 `JoinHandle`，可以 `.await` 它得到結果。我們也來做一個。

### 用一個共用的信箱

背景的工作和等結果的人，是兩個不同的 `Task`。它們之間放一個共用的信箱：

```rust,ignore
struct Shared<T> {
    result: Option<T>,    // 結果放這裡
    waker: Option<Waker>, // 誰在等
}
```

- **做事的人**：完成後把結果放進去，如果有人在等，就叫醒他。
- **等的人**：看看有沒有結果。沒有的話，留下自己的 `Waker`，然後回傳 `Pending`。

```rust
# use std::collections::VecDeque;
# use std::pin::Pin;
# use std::sync::{Arc, Mutex};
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
# type BoxFuture = Pin<Box<dyn Future<Output = ()> + Send>>;
# type Queue = Arc<Mutex<VecDeque<Arc<Task>>>>;
#
# struct Task {
#     future: Mutex<Option<BoxFuture>>,
#     queue: Queue,
#     executor: Thread,
# }
#
# impl Wake for Task {
#     fn wake(self: Arc<Self>) {
#         self.queue.lock().expect("鎖壞了").push_back(Arc::clone(&self));
#         self.executor.unpark();
#     }
# }
#
# impl Task {
#     fn run(task: Arc<Task>) -> bool {
#         let waker = Waker::from(Arc::clone(&task));
#         let mut cx = Context::from_waker(&waker);
#
#         let mut slot = task.future.lock().expect("鎖壞了");
#         let Some(future) = slot.as_mut() else {
#             return false;
#         };
#         if future.as_mut().poll(&mut cx).is_pending() {
#             return false;
#         }
#         *slot = None;
#         true
#     }
# }
#
struct Shared<T> {
    result: Option<T>,
    waker: Option<Waker>,
}

struct JoinHandle<T> {
    shared: Arc<Mutex<Shared<T>>>,
}

impl<T> Future for JoinHandle<T> {
    type Output = T;

    fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<T> {
        let mut shared = self.shared.lock().expect("鎖壞了");
        match shared.result.take() {
            Some(value) => Poll::Ready(value),
            None => {
                shared.waker = Some(cx.waker().clone()); // 每次都換成最新的
                Poll::Pending
            }
        }
    }
}

struct Executor {
    queue: Queue,
}

impl Executor {
    fn new() -> Self {
        Self { queue: Arc::new(Mutex::new(VecDeque::new())) }
    }

    fn spawn<F>(&self, future: F) -> JoinHandle<F::Output>
    where
        F: Future + Send + 'static,
        F::Output: Send + 'static,
    {
        let shared = Arc::new(Mutex::new(Shared { result: None, waker: None }));
        let handle = JoinHandle { shared: Arc::clone(&shared) };

        // 包一層：做完之後，把結果放進信箱
        let wrapped = async move {
            let value = future.await;
            let mut shared = shared.lock().expect("鎖壞了");
            shared.result = Some(value);
            if let Some(waker) = shared.waker.take() {
                waker.wake();
            }
        };

        let task = Arc::new(Task {
            future: Mutex::new(Some(Box::pin(wrapped))),
            queue: Arc::clone(&self.queue),
            executor: thread::current(),
        });
        task.wake();
        handle
    }

    fn next_task(&self) -> Option<Arc<Task>> {
        self.queue.lock().expect("鎖壞了").pop_front()
    }

    fn block_on<F>(&self, future: F) -> F::Output
    where
        F: Future + Send + 'static,
        F::Output: Send + 'static,
    {
        let handle = self.spawn(future); // 最外層的工作也是一個 Task
        loop {
            while let Some(task) = self.next_task() {
                Task::run(task);
            }
            if let Some(value) = handle.shared.lock().expect("鎖壞了").result.take() {
                return value;
            }
            thread::park();
        }
    }
}

async fn add_slowly(a: i32, b: i32) -> i32 {
    Delay::new(Duration::from_millis(300)).await;
    a + b
}

fn main() {
    let executor = Executor::new();

    let x = executor.spawn(add_slowly(1, 2));
    let y = executor.spawn(add_slowly(10, 20));

    let total = executor.block_on(async move {
        println!("等背景的工作");
        x.await + y.await
    });
    println!("{}", total); // 33
}
```

（`Delay` 和 `Task` 與上一集相同，藏起來了。）

### 走一遍

有三個 `Task`：`x`、`y`，和最外層的「main 工作」。

1. 三個都在清單裡，依序 `poll`。`x` 和 `y` 遇到 `Delay`，回傳 `Pending`。
2. 「main 工作」`.await` `x` 的 `JoinHandle`。信箱是空的，所以留下**「main 工作」自己的 `Waker`**，回傳 `Pending`。
3. executor 睡著。
4. 時間到，`x` 被叫醒，算出 3，放進信箱，然後呼叫信箱裡的 `Waker`。於是「main 工作」被排回清單。
5. 「main 工作」再次被 `poll`，從信箱拿到 3，繼續往下等 `y`。

兩個 `Delay` 同時在倒數，所以總共約 300 毫秒，不是 600。

### `cx` 裡是誰的 `Waker`？

這是最容易搞混的地方。`JoinHandle` 自己不是 `Task`，它被包在「main 工作」裡面。executor 只認得 `Task`，`poll` 哪個 `Task`，`cx` 裡放的就是那個 `Task` 的 `Waker`，然後一路往裡面傳。

所以不管裡面有幾層 `Future`，拿到的都是**最外層那個 `Task` 的 `Waker`**。被叫醒時，也是整個 `Task` 重新 `poll`，再一層一層走到剛才停下來的地方。

### 為什麼型別這麼長？

`F: Future + Send + 'static`，和 `thread::spawn` 的條件一樣，理由也一樣：工作可能在別的執行緒上使用，而且不知道會活多久。所以你也會看到 `tokio::spawn` 有同樣的要求。

`block_on` 在最外層的工作完成時就會回傳，**不會等其他背景的工作**。Tokio 也是這樣：`main` 結束，背景的工作就會被丟掉。想等它們，就要 `.await` 它們的 `JoinHandle`。

## 重點整理

- `JoinHandle` 也是一個 `Future`，透過共用的狀態拿到結果。
- 完成的人放好結果，再叫醒等待的人。
- `cx` 裡的 `Waker`，永遠屬於正在被 `poll` 的那個 `Task`。
- `block_on` 只等最外層的工作。
