# Writing a Reactor by Hand

## Goal of This Episode

Connect `mio` to our executor, so that it can handle a real network.

## Main Text

We don't have to change a single line of the executor! It only cares that someone calls `wake`, not who calls it. It used to be the timing thread, and now it's the reactor.

### The Plan

The reactor has a register that says: "If something happens on this `Token`, wake up this `Waker`."

| Step | The executor's thread | The reactor's thread |
|---|---|---|
| 1 | `poll`s a `Task` | Sleeps on `mio` |
| 2 | Writes in the register: `Token` 3 → my `Waker` | |
| 3 | Reads data and gets `WouldBlock` | |
| 4 | Returns `Pending` and goes to sleep | |
| 5 | | There's data for `Token` 3! |
| 6 | | Finds the `Waker` in the register and calls `wake()` |
| 7 | Wakes up, `poll`s again, and this time gets the data | |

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
#         self.queue.lock().expect("The lock is broken").push_back(Arc::clone(&self));
#         self.executor.unpark();
#     }
# }
#
# impl Task {
#     fn run(task: Arc<Task>) -> bool {
#         let waker = Waker::from(Arc::clone(&task));
#         let mut cx = Context::from_waker(&waker);
#
#         let mut slot = task.future.lock().expect("The lock is broken");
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
#         let mut shared = self.shared.lock().expect("The lock is broken");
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
#             let mut shared = shared.lock().expect("The lock is broken");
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
#         self.queue.lock().expect("The lock is broken").pop_front()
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
#             if let Some(value) = handle.shared.lock().expect("The lock is broken").result.take() {
#                 return value;
#             }
#             thread::park();
#         }
#     }
# }
#
struct Reactor {
    registry: Registry,                   // For registering with mio
    wakers: Mutex<HashMap<Token, Waker>>, // The register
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
                poll.poll(&mut events, None).expect("mio failed");
                for event in &events {
                    let key = event.token();
                    let waker = shared.wakers.lock().expect("The lock is broken").remove(&key);
                    if let Some(waker) = waker {
                        waker.wake();
                    }
                }
            }
        });
        Ok(reactor)
    }

    // Issue a new name tag
    fn register(&self, source: &mut impl Source) -> io::Result<Token> {
        let token = Token(self.next_token.fetch_add(1, Ordering::Relaxed));
        self.registry.register(source, token, Interest::READABLE)?;
        Ok(token)
    }

    // Try the action once, and wait for a notification if it can't be done
    fn poll_io<T>(
        &self,
        token: Token,
        cx: &mut Context,
        action: impl FnOnce() -> io::Result<T>,
    ) -> Poll<io::Result<T>> {
        // Register first, then try
        self.wakers.lock().expect("The lock is broken").insert(token, cx.waker().clone());

        match action() {
            Err(e) if e.kind() == ErrorKind::WouldBlock => Poll::Pending,
            result => {
                self.wakers.lock().expect("The lock is broken").remove(&token);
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
    println!("Someone connected");

    let token = reactor.register(&mut stream)?;
    let mut buf = [0; 1024];
    loop {
        let read = Read { reactor: &reactor, token, stream: &mut stream, buf: &mut buf };
        let n = read.await?;
        if n == 0 {
            println!("The other side left");
            return Ok(());
        }
        println!("Received: {}", String::from_utf8_lossy(&buf[..n])); // Bytes back into a string
    }
}

fn main() -> io::Result<()> {
    let reactor = Reactor::start()?;
    let listener = TcpListener::bind("127.0.0.1:0".parse().expect("The address is wrong"))?;
    let addr = listener.local_addr()?;

    // Pretend to be a guest with an ordinary thread
    thread::spawn(move || {
        let mut stream = std::net::TcpStream::connect(addr).expect("Failed to connect");
        for text in ["hello", "async"] {
            thread::sleep(Duration::from_millis(300));
            stream.write_all(text.as_bytes()).expect("Failed to send");
        }
    });

    Executor::new().block_on(serve(reactor, listener))
}
```

This is the longest piece of code so far. Start with `serve` at the bottom, which reads just like an ordinary program: wait for someone to connect, and then read data over and over. Then look further up at `Accept` and `Read`. All they do is hand an action to `poll_io`. The real substance is all in `poll_io`.

(The `Read as _` at the beginning says "I want to use the methods of this `trait`, but I don't need its name", so that it doesn't clash with the `Read` we define ourselves.)

### Why Register before Trying?

Suppose it were the other way around:

1. We first try to read, and get `WouldBlock`.
2. **Right at this moment, the data arrives.** The reactor looks through the register, finds nobody, and so does nothing.
3. Only then do we write the `Waker` in the register and go to sleep.

The notification has already passed, and nobody will ever come to wake us up. This kind of mistake is called a **lost wakeup**. It only happens when the timing is just right, so it's extremely hard to find.

By registering first and trying afterwards, there's no such gap: if the data arrived earlier, this attempt succeeds, and if it arrives later, our name is already in the register.

Besides, we register again on every `poll`, so what's used is always the **latest** `Waker`, following the rule from Episode 10. The `Token`, on the other hand, doesn't change. It goes with the connection: a connection keeps the same number from beginning to end, no matter how many `.await`s there are along the way.

### It's Done!

We now have an executor, `Task`s, `JoinHandle`s, and a reactor, which together make up the skeleton of a runtime. A lot of things have been left out: timers, waiting when writing, cleaning up when a connection closes, and having several threads work together. Tokio has done all of these for you.

But the next time you see `socket.read(&mut buf).await`, you'll know what's happening behind it: leave a `Waker` → try to read → not yet → do something else → get woken up → continue from the same place.

## Recap

- The reactor remembers "which `Token` corresponds to which `Waker`", and wakes it up when there's an event.
- Register the `Waker` first and then try the action, so that no notification is missed.
- `WouldBlock` corresponds to `Pending`.
- Whether it's a timer or a network, it all comes down to calling `wake`, so the executor doesn't have to change.
