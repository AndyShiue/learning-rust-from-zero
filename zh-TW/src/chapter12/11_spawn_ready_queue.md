# `spawn` 與 ready queue

## 本集目標

讓 executor 同時照顧很多個獨立的工作。

## 正文

目前的 `block_on` 只能處理一個 `Future`。`JoinAll` 雖然可以放很多個，但任何一個被叫醒，它就得**全部問一遍**。有一萬個工作時，每次都要問一萬次，太浪費了。

理想的情況是：**誰好了，就只 `poll` 誰**。

### 待辦清單

想法是準備一張待辦清單，叫做 **ready queue**：

```ignore
      +------------ wake <------------+
      |                               |
      v                               |
[ ready queue ] -----> poll ------> Pending（先放一邊，等人叫醒）
                         |
                         +--------> Ready（完成）
```

- executor 一直從清單拿出工作來 `poll`。
- 還沒好的就放一邊，**不放回清單**。
- 工作被 `wake` 的時候，把**自己**放回清單。
- 清單空了，executor 就睡覺。

### `Task`

要能「把自己放回去」，工作就要知道清單在哪裡。所以把 `Future` 和這些資訊包在一起，叫做 **`Task`**：

```rust
use std::collections::VecDeque;
# use std::pin::Pin;
use std::sync::{Arc, Mutex};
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
type BoxFuture = Pin<Box<dyn Future<Output = ()> + Send>>;
type Queue = Arc<Mutex<VecDeque<Arc<Task>>>>;

struct Task {
    future: Mutex<Option<BoxFuture>>, // 完成後變成 None
    queue: Queue,                     // 要排進哪張清單
    executor: Thread,                 // 要叫醒哪一條執行緒
}

impl Wake for Task {
    fn wake(self: Arc<Self>) {
        self.queue.lock().expect("鎖壞了").push_back(Arc::clone(&self));
        self.executor.unpark();
    }
}

impl Task {
    // 推進一次，回傳「這次是不是剛好完成」
    fn run(task: Arc<Task>) -> bool {
        let waker = Waker::from(Arc::clone(&task)); // Task 自己就是 Waker
        let mut cx = Context::from_waker(&waker);

        let mut slot = task.future.lock().expect("鎖壞了");
        let Some(future) = slot.as_mut() else {
            return false; // 早就完成了，不能再 poll
        };
        if future.as_mut().poll(&mut cx).is_pending() {
            return false;
        }
        *slot = None;
        true
    }
}

struct Executor {
    queue: Queue,
    remaining: usize, // 還有幾個沒完成
}

impl Executor {
    fn new() -> Self {
        Self { queue: Arc::new(Mutex::new(VecDeque::new())), remaining: 0 }
    }

    fn spawn(&mut self, future: impl Future<Output = ()> + Send + 'static) {
        let task = Arc::new(Task {
            future: Mutex::new(Some(Box::pin(future))),
            queue: Arc::clone(&self.queue),
            executor: thread::current(),
        });
        self.remaining += 1;
        task.wake(); // 第一次也要排進清單
    }

    fn next_task(&self) -> Option<Arc<Task>> {
        self.queue.lock().expect("鎖壞了").pop_front()
    }

    fn run(&mut self) {
        while self.remaining > 0 {
            while let Some(task) = self.next_task() {
                if Task::run(task) {
                    self.remaining -= 1;
                }
            }
            if self.remaining > 0 {
                thread::park(); // 清單空了，但還有人沒完成
            }
        }
    }
}

async fn cook(name: &str, millis: u64) {
    println!("{}：開始", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}：完成", name);
}

fn main() {
    let mut executor = Executor::new();
    executor.spawn(cook("煮飯", 300));
    executor.spawn(cook("煎蛋", 100));
    executor.spawn(cook("燙青菜", 200));
    executor.run();
    println!("開飯了");
}
```

這是整章最重要的一段程式。請順著「煎蛋」走一遍：

1. `spawn` 把它包成 `Task`，用 `wake` 排進清單。
2. `run` 拿出來 `poll`。它印出「開始」，遇到 `Delay`。`Delay` 從 `cx` 拿到 `Waker`，也就是**這個 `Task` 自己**，交給計時的執行緒。回傳 `Pending`。
3. 清單空了，executor 睡著。
4. 100 毫秒後，計時的執行緒呼叫 `wake`。`Task` 把自己放回清單，並叫醒 executor。
5. executor 醒來，從清單只拿到「煎蛋」，只 `poll` 它，於是完成了。

「煮飯」和「燙青菜」在這段時間完全沒有被打擾。

### 為什麼是這些型別？

- `Arc<Task>`：清單裡有一份，`Waker` 也有一份，所以是共享的。
- `Mutex<...>` 和 `Send`：`Waker` 可能在別的執行緒上被呼叫，所以 `Task` 必須能安全地跨執行緒。
- `Option<BoxFuture>`：同一個 `Task` 可能被 `wake` 很多次，清單裡會有好幾份。已經完成的再被拿出來時，看到 `None` 就跳過，不會違反「`Ready` 之後不能再 `poll`」的規則。

重複排進清單，會多 `poll` 幾次，不會出錯，只是浪費。真正的 runtime 會用一個 `AtomicBool` 記住「已經在清單裡了」：要排隊時呼叫 `swap(true, ...)`，它會放進 `true`，同時告訴你**原本**是什麼，整個過程不可分割。原本就是 `true` 的話，表示已經有人排好了，不用再排。

### 拿鎖的小陷阱

`next_task` 特別寫成一個函數，是有原因的。如果直接寫：

```rust,ignore
while let Some(task) = self.queue.lock().expect("鎖壞了").pop_front() {
    Task::run(task);
}
```

`lock()` 得到的 guard 會活到**整個大括號結束**。這時候 `Task::run` 裡如果有人 `wake`，就會想拿同一個鎖，於是死鎖。寫成函數的話，回傳之前鎖就放開了。

## 重點整理

- `Task` 是 `Future` 加上「怎麼把自己排回去」的資訊。
- ready queue 只放可以前進的工作，誰被 `wake` 就 `poll` 誰。
- 清單空了，executor 就睡覺。
