# From 12.6 to 12.21 · A Bridge Back to Tokio

If you’re following **Path C · Practical Rust**, read this bridge guide after [12.6](chapter12/06_future_trait.md), then continue with [12.21, Back to Tokio](chapter12/21_back_to_tokio.md). If you’re reading the book in order, Episodes 12.7–12.20 walk you through the details. You can save this page for review.

## Who Accepts the Next Connection?

Think back to the [server in 12.1](chapter12/01_first_async_program.md). The main loop waits for a connection with `listener.accept().await`, then hands the work of sending the response to `tokio::spawn`. Suppose the server can’t write to the first `socket` just now. Someone else connects. What happens next?

1. **The main loop can accept another connection.** With `spawn`, you give the runtime a `Future` to schedule as an independent task (`Task`). The main loop can go back to waiting for a connection. Even on a single thread, the two jobs can take turns.
2. **While the write has to wait, the thread can do other work.** The executor picks a runnable `Task` and calls `poll` on its `Future`. When execution reaches `socket.write_all(response.as_bytes()).await`, a successful write lets the code continue right away. If the write has to wait, its `Future` returns `Pending`. The `Task` can then yield, giving the executor a chance to run another task.
3. **How does the task know when to try again?** The executor in 12.6 used `Waker::noop()` and tried again as soon as it saw `Pending`. That wastes CPU time. A `Future` waiting for I/O arranges a wake-up before returning `Pending`. It can get the task’s `Waker` from the `Context` and leave it with the component that will send the notification. If that component stores a `Waker`, it needs to use the one from the latest call to `poll`.
4. **A notification means it’s time to try again.** The reactor watches for I/O events. When the `socket` might be writable again, the reactor uses the `Waker` to notify the runtime so it can schedule the `Task` again. The executor’s next call to `poll` might still get `Pending`. Once it gets `Ready(value)`, the operation has a result, which could be an error. Don’t poll that completed `Future` again.

What if we took out `tokio::spawn` and ran `write_all(...).await` right in the main loop? Other tasks could still run during the wait. But the loop itself couldn’t reach the next `accept().await` until the write finished. **What’s the difference between pausing at `.await` and giving another task a job of its own?** Think about that second connection.

## What Are We Waiting For?

The hand-written executor mentioned in 12.21 has a few more features than the one in 12.6. In [12.11](chapter12/11_spawn_ready_queue.md), the executor takes runnable tasks from a ready queue and polls them in turn. In [12.12](chapter12/12_join_handle.md), `spawn` also returns a `JoinHandle` so we can wait for the background task’s result.

| Question | Hand-written version in 12.12 | Tokio |
| --- | --- | --- |
| When can the task start? | `spawn` puts the task in the ready queue for the executor to run. | `spawn` hands the task to the runtime. The task can start before you await its handle. |
| If the task returns `T`, what does `handle.await` give you? | You get `T` directly. | You get `Result<T, JoinError>`. If the task panics, for example, you get `Err`. |
| When does `block_on` return? | It waits for all tasks to finish, then returns the result of the `Future` you passed in. | `Runtime::block_on` returns once the `Future` you passed in completes. Other background tasks may still have work to do. |

The two versions of `block_on` also have different bounds. In 12.12, `block_on` passes your `Future` to `spawn`. Tokio’s `Runtime::block_on` drives it on the calling thread, so the `Send + 'static` bounds that `tokio::spawn` requires don’t apply here.

Suppose a Tokio task returns `Result<String, E>`. If `handle.await` gives you `Ok(Err(e))`, the task ran to completion, but the operation inside it failed. The outer `Result` tells you whether you got the task’s return value. The inner `Result` is that value.

The server in 12.1 lets go of the handle returned by `tokio::spawn`. Dropping an ordinary Tokio `JoinHandle` gives up your way to get the result through that handle. The task can keep running, though it might run out of time if the runtime shuts down. If you need the result, await the handle and check the `Result` before shutting down. In 12.31, you’ll see that dropping a whole `JoinSet` has a different effect.

## What Does a `Future` Keep Across `.await`?

When a `Future` pauses, it needs to remember where it left off and keep the data it will need to continue. That’s the job of the [state machine in 12.15](chapter12/15_state_machine.md). You can read the `Send + 'static` bounds on `tokio::spawn` as two questions. Both apply to the `Future` you pass in and to its output.

- **Can the work continue on a different thread?** If you need an `Rc` after `.await`, the `Future` has to keep it. As we saw in [9.5](chapter9/05_rc_multithread.md), an `Rc` can’t travel between threads, so a `Future` that holds one can’t be `Send` either. If you create and finish using the `Rc` inside a small block within the task, you can keep just the integer you computed and let the `Rc` go before the wait. But if you use `async move` to bring an `Rc` in from outside, the `Future` already holds it when it’s created.
- **Could borrowed data expire too soon?** Recall `'static` from [9.3](chapter9/03_send_sync.md). Moving a `String` you own into the `Future` gives the task its own data. Moving a reference to a local variable still leaves you bound by the reference’s original lifetime. The `'static` bound lets the task outlive its caller. The task itself can finish at any time.

## What to Watch For in Later Episodes

- **12.22–12.23** A long computation can keep a thread too busy to run other tasks. `join!` polls a fixed number of branches in turn within one task. Each branch can have a different output type. [The `JoinAll` in 12.9](chapter12/09_naive_join.md) takes a number of branches chosen at runtime, all with output `()`. Neither approach automatically moves blocking work to another thread.
- **12.27–12.28** Dropping an unfinished I/O `Future` means it won’t be polled again. Any reads or writes that already happened still count. Before you retry, work out how far the operation got. Keep this separate from giving up the handle to an independent task.
- **12.34** The standard library’s `Future` and `Poll` define how to ask for progress and report it. The runtime and its components provide services such as scheduling, timers, and I/O notifications. For now, the key point about `Pin` is that once you pin a value that needs a stable address, it has to stay in place. Episodes 12.15–12.19 explain why.

## Try These Without Looking Back

1. A `socket` might be writable again. Who detects the event? Who calls `poll`? Does the notification mean the whole response has gone out?
2. Your main function just called `tokio::spawn` and is about to return. How can you make sure you get the task’s result?
3. You moved an `Rc` into a `Future` with `async move`. Why might `tokio::spawn` still reject it?

## Check Your Answers

1. The reactor detects the I/O event and uses the `Waker` to notify the runtime. The executor calls `poll` again to see whether the task can make progress. The write might still be incomplete. For more on how wake-ups work, see [12.10](chapter12/10_waker.md) and [12.13](chapter12/13_mio.md).
2. Keep the `JoinHandle`, use `handle.await` before the main function returns, and check the outer `Result`. If the task itself returns a `Result`, check that too.
3. `move` changes who owns the `Rc`. The `Rc` still can’t travel between threads, so the `Future` holding it can’t be `Send`.

Continue with [12.21, Back to Tokio](chapter12/21_back_to_tokio.md). To tell your AI tutor where you are, try “I’m following Path C · Practical Rust. I’ve finished 12.6 and the bridge guide. I haven’t read 12.7–12.20 yet.” You can come back later to build a runtime, explore self-references and `Unpin`, or learn about async recursion.
