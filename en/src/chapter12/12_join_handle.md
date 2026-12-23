# `spawn` and `JoinHandle`

## Goal of This Episode

Get the result of a background job.

## Main Text

With the `spawn` of the previous episode, we could only throw jobs out there, without getting a result. `tokio::spawn` gives you a `JoinHandle`, and you can `.await` it to get the result. Let's make one too.

### A Shared Mailbox

The background job and whoever waits for the result are two different `Task`s. Between them, we place a shared mailbox:

```rust,ignore
struct Shared<T> {
    result: Option<T>,    // The result goes here
    waker: Option<Waker>, // Who's waiting
}
```

- **The one doing the job**: puts the result in when it's done, and wakes up whoever is waiting, if anyone.
- **The one waiting**: looks for a result. If there isn't one, it leaves its own `Waker` and returns `Pending`.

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
        let mut shared = self.shared.lock().expect("The lock is broken");
        match shared.result.take() {
            Some(value) => Poll::Ready(value),
            None => {
                shared.waker = Some(cx.waker().clone()); // Always keep the latest one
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

        // Wrap it in another layer: when it's done, put the result in the mailbox
        let wrapped = async move {
            let value = future.await;
            let mut shared = shared.lock().expect("The lock is broken");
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
        self.queue.lock().expect("The lock is broken").pop_front()
    }

    fn block_on<F>(&self, future: F) -> F::Output
    where
        F: Future + Send + 'static,
        F::Output: Send + 'static,
    {
        let handle = self.spawn(future); // The outermost job is a Task too
        loop {
            while let Some(task) = self.next_task() {
                Task::run(task);
            }
            if let Some(value) =
                handle.shared.lock().expect("The lock is broken").result.take()
            {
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
        println!("Waiting for the background jobs");
        x.await + y.await
    });
    println!("{}", total); // 33
}
```

(`Delay` and `Task` are the same as in the previous episode, and are hidden.)

### Walking through It

There are three `Task`s: `x`, `y`, and the outermost "main job".

1. All three are on the list and are `poll`ed in order. `x` and `y` reach their `Delay` and return `Pending`.
2. The "main job" `.await`s the `JoinHandle` of `x`. The mailbox is empty, so it leaves **the "main job"'s own `Waker`** and returns `Pending`.
3. The executor falls asleep.
4. The time is up, and `x` is woken up. It works out 3, puts it in the mailbox, and calls the `Waker` in the mailbox. So the "main job" lines up on the list again.
5. The "main job" is `poll`ed again, gets 3 from the mailbox, and goes on to wait for `y`.

The two `Delay`s count down at the same time, so it takes about 300 milliseconds in total, not 600.

### Whose `Waker` Is in `cx`?

This is the easiest place to get confused. A `JoinHandle` isn't a `Task` itself; it's wrapped inside the "main job". The executor only knows about `Task`s. Whichever `Task` it `poll`s, the `cx` contains the `Waker` of that `Task`, which is then passed all the way in.

So no matter how many layers of `Future`s there are, they all get **the `Waker` of the outermost `Task`**. When it's woken up, the whole `Task` is `poll`ed again, and goes in layer by layer until it reaches the place where it stopped.

### Why Are the Types So Long?

`F: Future + Send + 'static` is the same as the conditions of `thread::spawn`, and for the same reason: the job may be used on another thread, and nobody knows how long it will live. So you'll see the same requirements on `tokio::spawn`.

`block_on` returns as soon as the outermost job completes, and **doesn't wait for the other background jobs**. Tokio is like this too: when `main` ends, the background jobs are dropped. If you want to wait for them, you have to `.await` their `JoinHandle`s.

## Recap

- A `JoinHandle` is a `Future` too, and gets the result through shared state.
- Whoever completes the job puts the result in place first, and then wakes up whoever is waiting.
- The `Waker` in `cx` always belongs to the `Task` that's being `poll`ed.
- `block_on` only waits for the outermost job.
