# 手寫 reactor

## 本集目標

把 `mio` 接上我們的 executor，讓它能處理真正的網路。

## 正文

executor 一行都不用改！它只在乎有人呼叫 `wake`，不在乎是誰呼叫的。之前是計時的執行緒，現在換成 reactor。

### 計畫

reactor 有一本登記簿：「哪個 `Token` 有動靜，就叫醒哪個 `Waker`」。

| 順序 | executor 的執行緒 | reactor 的執行緒 |
|---|---|---|
| 1 | `poll` 一個 `Task` | 睡在 `mio` 上 |
| 2 | 在登記簿寫下：`Token` 3 → 我的 `Waker` | |
| 3 | 讀資料，得到 `WouldBlock` | |
| 4 | 回傳 `Pending`，去睡覺 | |
| 5 | | `Token` 3 有資料了！ |
| 6 | | 從登記簿找到 `Waker`，呼叫 `wake()` |
| 7 | 醒來，再 `poll` 一次，這次讀到了 | |

```rust
# extern crate mio;
#
use mio::event::Source;
use mio::net::{TcpListener, TcpStream};
use mio::{Events, Interest, Registry, Token};
use std::collections::HashMap;
# use std::collections::VecDeque;
use std::io::{self, ErrorKind, Read as _, Write as _};
# use std::pin::Pin;
use std::sync::atomic::{AtomicUsize, Ordering};
# use std::sync::{Arc, Mutex};
# use std::task::{Context, Poll, Wake, Waker};
# use std::thread::{self, Thread};
# use std::time::Duration;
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
# struct Shared<T> {
#     result: Option<T>,
#     waker: Option<Waker>,
# }
#
# struct JoinHandle<T> {
#     shared: Arc<Mutex<Shared<T>>>,
# }
#
# impl<T> Future for JoinHandle<T> {
#     type Output = T;
#
#     fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<T> {
#         let mut shared = self.shared.lock().expect("鎖壞了");
#         match shared.result.take() {
#             Some(value) => Poll::Ready(value),
#             None => {
#                 shared.waker = Some(cx.waker().clone());
#                 Poll::Pending
#             }
#         }
#     }
# }
#
# struct Executor {
#     queue: Queue,
# }
#
# impl Executor {
#     fn new() -> Self {
#         Self { queue: Arc::new(Mutex::new(VecDeque::new())) }
#     }
#
#     fn spawn<F>(&self, future: F) -> JoinHandle<F::Output>
#     where
#         F: Future + Send + 'static,
#         F::Output: Send + 'static,
#     {
#         let shared = Arc::new(Mutex::new(Shared { result: None, waker: None }));
#         let handle = JoinHandle { shared: Arc::clone(&shared) };
#
#         let wrapped = async move {
#             let value = future.await;
#             let mut shared = shared.lock().expect("鎖壞了");
#             shared.result = Some(value);
#             if let Some(waker) = shared.waker.take() {
#                 waker.wake();
#             }
#         };
#
#         let task = Arc::new(Task {
#             future: Mutex::new(Some(Box::pin(wrapped))),
#             queue: Arc::clone(&self.queue),
#             executor: thread::current(),
#         });
#         task.wake();
#         handle
#     }
#
#     fn next_task(&self) -> Option<Arc<Task>> {
#         self.queue.lock().expect("鎖壞了").pop_front()
#     }
#
#     fn block_on<F>(&self, future: F) -> F::Output
#     where
#         F: Future + Send + 'static,
#         F::Output: Send + 'static,
#     {
#         let handle = self.spawn(future);
#         loop {
#             while let Some(task) = self.next_task() {
#                 Task::run(task);
#             }
#             if let Some(value) = handle.shared.lock().expect("鎖壞了").result.take() {
#                 return value;
#             }
#             thread::park();
#         }
#     }
# }
#
struct Reactor {
    registry: Registry,                   // 用來向 mio 登記
    wakers: Mutex<HashMap<Token, Waker>>, // 登記簿
    next_token: AtomicUsize,
}

impl Reactor {
    fn start() -> io::Result<Arc<Reactor>> {
        let mut poll = mio::Poll::new()?;
        let reactor = Arc::new(Reactor {
            registry: poll.registry().try_clone()?,
            wakers: Mutex::new(HashMap::new()),
            next_token: AtomicUsize::new(0),
        });

        let shared = Arc::clone(&reactor);
        thread::spawn(move || {
            let mut events = Events::with_capacity(128);
            loop {
                poll.poll(&mut events, None).expect("mio 出錯");
                for event in &events {
                    let waker = shared.wakers.lock().expect("鎖壞了").remove(&event.token());
                    if let Some(waker) = waker {
                        waker.wake();
                    }
                }
            }
        });
        Ok(reactor)
    }

    // 發一個新的名牌
    fn register(&self, source: &mut impl Source) -> io::Result<Token> {
        let token = Token(self.next_token.fetch_add(1, Ordering::Relaxed));
        self.registry.register(source, token, Interest::READABLE)?;
        Ok(token)
    }

    // 試著做一次 action，做不到就等通知
    fn poll_io<T>(
        &self,
        token: Token,
        cx: &mut Context,
        action: impl FnOnce() -> io::Result<T>,
    ) -> Poll<io::Result<T>> {
        // 先登記，再嘗試
        self.wakers.lock().expect("鎖壞了").insert(token, cx.waker().clone());

        match action() {
            Err(e) if e.kind() == ErrorKind::WouldBlock => Poll::Pending,
            result => {
                self.wakers.lock().expect("鎖壞了").remove(&token);
                Poll::Ready(result)
            }
        }
    }
}

struct Accept<'a> {
    reactor: &'a Reactor,
    token: Token,
    listener: &'a TcpListener,
}

impl Future for Accept<'_> {
    type Output = io::Result<TcpStream>;

    fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<Self::Output> {
        self.reactor.poll_io(self.token, cx, || {
            let (stream, _) = self.listener.accept()?;
            Ok(stream)
        })
    }
}

struct Read<'a> {
    reactor: &'a Reactor,
    token: Token,
    stream: &'a mut TcpStream,
    buf: &'a mut [u8],
}

impl Future for Read<'_> {
    type Output = io::Result<usize>;

    fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<Self::Output> {
        let this = self.get_mut();
        this.reactor.poll_io(this.token, cx, || this.stream.read(this.buf))
    }
}

async fn serve(reactor: Arc<Reactor>, mut listener: TcpListener) -> io::Result<()> {
    let token = reactor.register(&mut listener)?;
    let mut stream = Accept { reactor: &reactor, token, listener: &listener }.await?;
    println!("有人連進來了");

    let token = reactor.register(&mut stream)?;
    let mut buf = [0; 1024];
    loop {
        let read = Read { reactor: &reactor, token, stream: &mut stream, buf: &mut buf };
        let n = read.await?;
        if n == 0 {
            println!("對方離開了");
            return Ok(());
        }
        println!("收到：{}", String::from_utf8_lossy(&buf[..n])); // 把 bytes 變回字串
    }
}

fn main() -> io::Result<()> {
    let reactor = Reactor::start()?;
    let listener = TcpListener::bind("127.0.0.1:0".parse().expect("位址寫錯了"))?;
    let addr = listener.local_addr()?;

    // 用普通的執行緒假裝客人
    thread::spawn(move || {
        let mut stream = std::net::TcpStream::connect(addr).expect("連不上");
        for text in ["hello", "async"] {
            thread::sleep(Duration::from_millis(300));
            stream.write_all(text.as_bytes()).expect("送不出去");
        }
    });

    Executor::new().block_on(serve(reactor, listener))
}
```

這是到目前為止最長的一段。先看最下面的 `serve`，它讀起來就像普通的程式：等人連進來，然後反覆讀資料。再往上看 `Accept` 和 `Read`，它們都只是把一個動作交給 `poll_io`。真正的重點都在 `poll_io` 裡。

（開頭的 `Read as _` 是說「我要用這個 `trait` 的方法，但不需要它的名字」，這樣就不會和我們自己定義的 `Read` 撞名。）

### 為什麼要先登記，再嘗試？

如果反過來：

1. 先試著讀，得到 `WouldBlock`。
2. **就在這個時候，資料到了。** reactor 去翻登記簿，沒有找到人，於是什麼都沒做。
3. 我們才把 `Waker` 寫進登記簿，然後去睡覺。

通知已經過去了，再也沒有人會來叫醒我們。這種錯誤叫做**漏掉喚醒**（lost wakeup），只在時間剛好的時候才會發生，非常難找。

先登記，再嘗試，就沒有這個空隙：資料如果早就到了，這次嘗試就會成功；之後才到的，登記簿裡已經有名字了。

而且每次 `poll` 都會重新登記，所以用的永遠是**最新的** `Waker`，遵守了第 10 集的規則。`Token` 則不會換，它跟著連線走：一條連線從頭到尾都是同一個號碼，不管中間 `.await` 了幾次。

### 完成了！

我們有了 executor、`Task`、`JoinHandle` 和 reactor，這就是一個 runtime 的骨架。它省略了很多東西：計時器、寫入時的等待、關閉連線時的清理、多條執行緒一起工作。這些 Tokio 都幫你做好了。

但是，下次再看到 `socket.read(&mut buf).await`，你會知道背後發生了什麼事：留下 `Waker` → 試著讀 → 還沒有 → 去忙別的 → 被叫醒 → 從原地繼續。

## 重點整理

- reactor 記住「哪個 `Token` 對應哪個 `Waker`」，有事件就叫醒它。
- 先登記 `Waker`，再嘗試動作，才不會漏掉通知。
- `WouldBlock` 對應到 `Pending`。
- 不管是計時器還是網路，最後都是呼叫 `wake`，所以 executor 不用改。
