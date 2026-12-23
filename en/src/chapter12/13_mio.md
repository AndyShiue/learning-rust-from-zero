# `mio`

## Goal of This Episode

Wait for many connections at the same time with a single thread.

## Main Text

### We Need a Doorkeeper

So far, for each thing we waited for, we started a thread just to wait for it. Now we're going to replace this part.

There are two roles in a runtime:

- **Executor**: takes `Task`s from the ready queue and `poll`s them. It doesn't know what's happening outside.
- **Reactor**: watches for events outside, such as whether any data has come in from the network. When something happens, it `wake`s the corresponding `Task`.

Operating systems have this ability built in: you hand over a whole pile of connections and say "**wake me up if anything happens on any of them**". Every system does it differently, and the `crate` called `mio` wraps them all in the same interface. Tokio uses it underneath too.

```bash
cargo add mio --features os-poll,net
```

### Two Doors, One Person Watching

```rust,editable
# extern crate mio;
#
use mio::net::TcpListener;
use mio::{Events, Interest, Poll, Token};
use std::io::ErrorKind;
use std::thread;
use std::time::Duration;

fn main() -> std::io::Result<()> {
    let mut poll = Poll::new()?;
    let mut events = Events::with_capacity(16);

    // A port of 0 asks the system to pick one that nobody is using
    let any = "127.0.0.1:0".parse().expect("The address is wrong");
    let mut front = TcpListener::bind(any)?;
    let mut back = TcpListener::bind(any)?;

    // Register: please watch these two doors for me
    poll.registry().register(&mut front, Token(0), Interest::READABLE)?;
    poll.registry().register(&mut back, Token(1), Interest::READABLE)?;

    // Another thread pretends to be guests, first through the back door, then the front
    let doors = [back.local_addr()?, front.local_addr()?];
    thread::spawn(move || {
        for addr in doors {
            thread::sleep(Duration::from_millis(300));
            let _ = std::net::TcpStream::connect(addr);
        }
    });

    let mut guests = 0;
    while guests < 2 {
        println!("Sleeping, waiting for events...");
        poll.poll(&mut events, None)?; // This is the only place that stops and waits

        for event in &events {
            let (name, listener) = match event.token() {
                Token(0) => ("front", &front),
                _ => ("back", &back),
            };
            match listener.accept() {
                Ok(_) => {
                    println!("Someone came in through the {} door", name);
                    guests += 1;
                }
                Err(e) if e.kind() == ErrorKind::WouldBlock => {} // A wasted trip
                Err(e) => return Err(e),
            }
        }
    }
    Ok(())
}
```

- **`Poll`**: a place where you can sleep and wait for events. (It just happens to have the same name as the `Poll` used by `Future`.)
- **`Token`**: a name tag. You attach a number when registering, and when there's an event, you're given the number back, so you know where something happened.
- **`Interest::READABLE`**: what I care about is "there's something to read". For a `TcpListener`, that means someone is connecting. When sending data, you also have to wait if the other side can't keep up, and what you care about then is `Interest::WRITABLE`, meaning "you can write now".
- **`None`**: there's no time limit; keep waiting until there's an event.

Whether you've registered two or ten thousand, there's only one thread sleeping on `poll`.

### What Is `WouldBlock`?

The standard library's `accept` stops and waits until someone comes. The `mio` version is **non-blocking**: if there's nobody, it immediately returns a `WouldBlock` error, meaning "if you did this now, you'd have to wait".

An event is only a hint that "if you try now, it will most likely succeed", and occasionally it's a wasted trip. So a `WouldBlock` doesn't mean that something is broken. Just go back to waiting.

Doesn't it look familiar? "Not ready yet, come back later" is exactly what `Pending` means. In the next episode, we'll connect the two.

`mio` itself isn't an async runtime. It has no `Future` and no `.await`; it's only responsible for notifying you of events.

## Recap

- The executor is responsible for `poll`ing, and the reactor for waiting for events outside.
- `mio` lets a single thread wait for many sources at the same time, and tells them apart with `Token`s.
- When a non-blocking operation can't be done yet, it immediately returns `WouldBlock`.
