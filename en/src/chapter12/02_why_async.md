# Why We Need `async`

## Goal of This Episode

See what problem async solves, and when you don't need it.

## Main Text

### Most of the Time Is Spent Waiting

In the server from the previous episode, the only real calculations are adding 1 to a number and putting together a piece of text. The rest of the time is spent waiting: for someone to connect, for data to arrive, and for data to be sent out.

Many programs are like this: web servers, chat software, web crawlers, and programs that talk to databases. This kind of work is called **I/O-bound**.

### One Thread for Each Person?

Multithreading can do it too: give each visitor their own thread, and let it take its time waiting. With a few hundred visitors, there's nothing wrong with this at all, and it's simpler.

But what if there are ten thousand visitors? Each thread needs its own stack, and the operating system has to keep switching between them. Ten thousand threads would be asleep nearly all the time, yet still take up a lot of resources.

Imagine a coffee shop where every customer gets their own clerk, who stands next to them from ordering until the coffee is ready. The clerks spend most of their time staring into space.

### Another Way: Do Something Else While Waiting

In a real coffee shop, one clerk takes A's order, starts the coffee machine, takes B's order while the coffee is pouring, and comes back when the machine beeps. **One clerk can look after many customers**, because most of the time was only spent waiting for a machine anyway.

That's what `async` is. `.await` is "the coffee machine is running, so I'll go and do something else". With just a few threads, you can look after thousands upon thousands of jobs that are waiting.

### Concurrency and Parallelism

These two words are easily confused:

- **Concurrency**: over the same period of time, **many things are in progress**. One clerk looks after five customers in turn.
- **Parallelism**: at the same instant, **many things are really being done at once**. Five clerks each make a coffee.

What `async` provides is **concurrency**. You can have concurrency with just one thread. By default, Tokio uses several threads, so you get both.

### When Don't You Need `async`?

`async` **doesn't make calculations faster**. If the job is compressing a video or calculating pi, the clerk is busy the whole time, and there's no "waiting" to make use of. This is called **CPU-bound**, and calls for multithreading, so that more cores can calculate together.

If it's just a small tool that reads a file, does some calculations, and prints the result, an ordinary program will do. Async makes a program more complicated, and is only worth it when there are many things to wait for at the same time.

| Situation | Suitable |
|---|---|
| Waiting for many network connections at once | `async` |
| Heavy calculations | Multithreading |
| Doing things one by one is fine | An ordinary program |

## Recap

- `async` suits work that spends most of its time waiting; just a few threads can look after many things.
- Concurrency means that many things are in progress; parallelism means that they're really being done at the same instant.
- `async` doesn't make calculations faster.
