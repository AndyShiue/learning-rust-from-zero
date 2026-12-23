# `spawn` and the Ready Queue

## Goal of This Episode

Let the executor look after many independent jobs at the same time.

## Main Text

Our current `block_on` can only handle one `Future`. `JoinAll` can hold many, but whenever any one of them is woken up, it has to **ask all of them**. With ten thousand jobs, that's ten thousand questions every time, which is far too wasteful.

The ideal is: **only `poll` the ones that are ready to move forward**.

### A To-Do List

The idea is to prepare a to-do list, called the **ready queue**:

```ignore
      +------------ wake <------------+
      |                               |
      v                               |
[ ready queue ] -----> poll ------> Pending (set it aside until it's woken up)
                         |
                         +--------> Ready (complete)
```

- The executor keeps taking jobs from the list and `poll`ing them.
- If a job isn't ready yet, it's set aside and **not put back on the list**.
- When a job is `wake`d, it puts **itself** back on the list.
- When the list is empty, the executor sleeps.

### `Task`

To be able to "put itself back", a job has to know where the list is. So we wrap a `Future` together with this information, and call it a **`Task`**:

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
    future: Mutex<Option<BoxFuture>>, // Becomes None when complete
    queue: Queue,                     // Which list to line up in
    executor: Thread,                 // Which thread to wake up
}

impl Wake for Task {
    fn wake(self: Arc<Self>) {
        self.queue.lock().expect("The lock is broken").push_back(Arc::clone(&self));
        self.executor.unpark();
    }
}

impl Task {
    // Push it forward once, and return "did it complete just now?"
    fn run(task: Arc<Task>) -> bool {
        let waker = Waker::from(Arc::clone(&task)); // The Task itself is the Waker
        let mut cx = Context::from_waker(&waker);

        let mut slot = task.future.lock().expect("The lock is broken");
        let Some(future) = slot.as_mut() else {
            return false; // It completed long ago and can't be polled again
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
    remaining: usize, // How many aren't complete yet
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
        task.wake(); // It has to line up the first time too
    }

    fn next_task(&self) -> Option<Arc<Task>> {
        self.queue.lock().expect("The lock is broken").pop_front()
    }

    fn run(&mut self) {
        while self.remaining > 0 {
            while let Some(task) = self.next_task() {
                if Task::run(task) {
                    self.remaining -= 1;
                }
            }
            if self.remaining > 0 {
                thread::park(); // The list is empty, but some aren't complete yet
            }
        }
    }
}

async fn cook(name: &str, millis: u64) {
    println!("{}: start", name);
    Delay::new(Duration::from_millis(millis)).await;
    println!("{}: done", name);
}

fn main() {
    let mut executor = Executor::new();
    executor.spawn(cook("Rice", 300));
    executor.spawn(cook("Eggs", 100));
    executor.spawn(cook("Greens", 200));
    executor.run();
    println!("Dinner is served");
}
```

This is the most important piece of code in the whole chapter. Please follow "Eggs" through it once:

1. `spawn` wraps it in a `Task` and puts it on the list with `wake`.
2. `run` takes it out and `poll`s it. It prints "start" and reaches the `Delay`. From `cx`, the `Delay` gets a `Waker`, which is **this very `Task`**, and gives it to the timing thread. It returns `Pending`.
3. The list is empty, and the executor falls asleep.
4. 100 milliseconds later, the timing thread calls `wake`. The `Task` puts itself back on the list and wakes up the executor.
5. The executor wakes up and finds only "Eggs" on the list. It `poll`s only that one, which then completes.

"Rice" and "Greens" weren't disturbed at all during this time.

### Why These Types?

- `Arc<Task>`: the list has one and the `Waker` has one, so it's shared.
- `Mutex<...>` and `Send`: the `Waker` may be called on another thread, so a `Task` must be able to cross threads safely.
- `Option<BoxFuture>`: the same `Task` may be `wake`d many times, and there will be several copies of it on the list. When one that has already completed is taken out again, we see the `None` and skip it, so we don't break the rule that "it can't be `poll`ed again after `Ready`".

Being on the list more than once only means a few extra `poll`s. It doesn't go wrong; it's just wasteful. A real runtime uses an `AtomicBool` to remember "it's already on the list". To line up, it calls `swap(true, ...)`, which puts in `true` and also tells you what was there **before**, all in one indivisible action. If it was already `true`, someone has already lined it up, and there's no need to do it again.

### A Little Trap with the Lock

There's a reason why `next_task` is a separate function. If we wrote this directly:

```rust,ignore
while let Some(task) = self.queue.lock().expect("The lock is broken").pop_front() {
    Task::run(task);
}
```

the guard from `lock()` would live until **the end of the whole pair of braces**. If someone called `wake` inside `Task::run` during that time, it would want the same lock, and we'd have a deadlock. With a function, the lock is released before it returns.

## Recap

- A `Task` is a `Future` plus the information about "how to line itself up again".
- The ready queue only holds jobs that can move forward; whoever is `wake`d gets `poll`ed.
- When the list is empty, the executor sleeps.
