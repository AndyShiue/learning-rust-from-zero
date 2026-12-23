# Deadlocks

## Goal of This Episode

Meet a multithreading problem that the compiler can't stop.

## Main Text

A holds the pen and is waiting for the paper. B holds the paper and is waiting for the pen. Neither lets go, so they'll wait forever. This is called a **deadlock**:

```rust,ignore,mdbook-runnable
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

fn main() {
    let pen = Arc::new(Mutex::new("pen"));
    let paper = Arc::new(Mutex::new("paper"));

    let (pen2, paper2) = (Arc::clone(&pen), Arc::clone(&paper));
    let handle = thread::spawn(move || {
        let _paper = paper2.lock().expect("The lock is broken"); // Takes the paper first
        thread::sleep(Duration::from_millis(100));
        let _pen = pen2.lock().expect("The lock is broken"); // Waits for the pen
        println!("B has finished writing");
    });

    let _pen = pen.lock().expect("The lock is broken"); // Takes the pen first
    thread::sleep(Duration::from_millis(100));
    let _paper = paper.lock().expect("The lock is broken"); // Waits for the paper
    println!("A has finished writing");

    drop((_pen, _paper));
    handle.join().expect("The thread failed");
}
```

When you run it, it just gets stuck and prints nothing, and you have to force it to stop.

(The `_` in front of the variable names tells the compiler "I know this isn't used". The value still stays until the scope ends, so the lock is held the whole time. If you wrote just a `_` on its own, it would be cleaned up immediately, as if you'd never taken it.)

### Why Doesn't the Compiler Care?

There's no data race and no use of invalid memory. Every line is legal; everyone is just waiting. It's a logic problem, and Rust can't check that for you.

### You Can Get Stuck All by Yourself

```rust,ignore,mdbook-runnable
use std::sync::Mutex;

fn main() {
    let m = Mutex::new(5);
    let a = m.lock().expect("The lock is broken");
    let b = m.lock().expect("The lock is broken"); // Waits for ourselves to let go
    println!("{} {}", *a, *b);
}
```

This may wait forever or it may panic, and you don't want either. Real programs aren't this obvious. Often, you hold a lock and call another function, which also needs to take the same lock.

### How to Avoid It

- **Take locks in the same order.** If everyone agrees to take the pen first and then the paper, nobody will be waiting for each other.
- **Take only one at a time.** Copy out the data you need first, release the lock, and then take the next one.
- **Hold it for as short a time as possible.** Don't call unfamiliar functions while holding a lock.
- **Put things in the same lock.** If two pieces of data are always used together, put them in one `Mutex<(A, B)>`.

## Recap

- In a deadlock, everyone waits for the others to let go, and nothing ever moves forward.
- It isn't a data race, and the compiler doesn't check for it.
- Take locks in a fixed order, and let go as soon as possible.
