# Runtimes Other Than Tokio

## Goal of This Episode

Learn what other choices there are, and which code depends on the runtime.

## Main Text

The standard library only defines `Future`, `Poll`, `Context`, `Waker`, and `Pin`. The executor, reactor, and timers that we made ourselves all belong to the runtime, and are provided by libraries. So there can be different runtimes for different needs:

- **Tokio**: the most widely used, with the most complete features and the most material on the internet.
- **smol**: small and simple, made up of several small parts, and good for reading the source code.
- **monoio** and **glommio**: each core is responsible for its own work without moving it to another core, in pursuit of extremely high I/O performance.
- **Embassy**: for small devices such as microcontrollers, and doesn't even need an operating system.

If you have no particular reason, choose Tokio.

### Which Code Is Tied to a Runtime?

**Not tied**, so it still works if you change the runtime:

- `async fn`, `.await`, and `Future`s you implement yourself.
- Tools that only combine things, such as `join!`, `select!`, and `FuturesUnordered`.
- Channels and locks, which only need a `Waker`.

**Tied**, because it needs the help of a role in the runtime:

- `tokio::spawn` needs Tokio's executor.
- `tokio::time::sleep` needs Tokio's timers.
- `tokio::net` needs Tokio's reactor.

If you use anything in the second group outside Tokio, it panics at run time and tells you that no runtime can be found.

When writing an application, just choose one, and you won't have to worry about this. You only need to consider supporting different runtimes when writing a library for others.

## Recap

- The standard library only provides the interface, and runtimes are provided by libraries.
- Tokio is the most common choice, and there are also runtimes for special needs.
- Code that only combines things isn't tied to a runtime; `spawn`, timers, and networking are.

Congratulations on finishing Chapter 12! 🎉 You started from a single `async fn`, built an executor, `Task`s, and a reactor with your own hands, took the state machine apart, and figured out `Pin`. Then you learned about channels, `select!`, cancellation, and how to end a program properly.

That's the end of the main content of the whole tutorial. You've come a very long way. There's one more appendix after this, which collects a few less common topics. Just read it whenever you're interested.
