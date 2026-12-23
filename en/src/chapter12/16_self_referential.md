# Self-referential `Future`s

## Goal of This Episode

See why some `Future`s can't simply be moved around.

## Main Text

The four episodes starting from this one explain what `Pin` really is. It's widely regarded as one of the hardest topics in Rust. If you don't understand it, that won't affect your use of `async`, and you can skip to Episode 21 for now.

### A Move Changes the Location

```rust,editable
fn main() {
    let a = String::from("hello");
    println!("a is at {:p}", &a);
    let b = a; // move
    println!("b is at {:p}", &b);
}
```

`{:p}` prints an address. `a` and `b` are two different variables, so they're usually in different locations. A move takes the value to a new place, and the old place is no longer valid.

This is normally no problem, because the ownership rules guarantee that nobody will use the old location again.

### Unless It Points to Itself

Think about the state machine from the previous episode. What if the function looks like this?

```rust,ignore
async fn greet() {
    let name = String::from("Ming");
    let r = &name;     // r borrows name
    something().await; // Stops here
    println!("{}", r); // Still used afterwards
}
```

While it's stopped at the `.await`, both `name` and `r` have to be stored:

```ignore
State machine at address 1000
|-- name: "Ming"
+-- r: 1000 ---> points to name in the same state machine
```

`r` points to another field **inside this very state machine**, which is called **self-referential**. What if we now move the whole state machine to address 2000?

```ignore
State machine at address 2000
|-- name: "Ming" (now at address 2000)
+-- r: 1000 ---> still points to 1000, which is no longer valid!
```

A move only copies the bytes exactly as they are, and nobody goes and changes `r`. So `r` becomes a dangling pointer, and using it afterwards is undefined behavior.

The `struct`s we write ourselves don't have this danger. If a field borrows from the `struct` itself, the borrow checker no longer lets you move it. But this structure appears naturally in the state machines that the compiler generates for `async fn`, so another solution is needed.

### When Is Moving Dangerous?

- **Before it's been `poll`ed**: it's still in `Start`, and there's no `r` inside yet, so moving it is perfectly safe. That's why we can pass a `Future` to `spawn` or put it in a `Box`.
- **After it's been `poll`ed**: it may be stopped at some `.await`, and may contain a self-reference, so it **can't be moved anymore**.

How do we prevent it from "being moved away after it's been `poll`ed"? Let's first see whether that's even possible when nothing special is done to prevent it. Here's a `Future` with no self-reference:

```rust,editable
use std::pin::Pin;
use std::task::{Context, Poll, Waker};

struct Counter {
    count: u32,
}

impl Future for Counter {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
        self.count += 1;
        println!("poll number {}, and I'm at {:p}", self.count, &*self);
        Poll::Pending
    }
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());

    let mut counter = Counter { count: 0 };
    let _ = Pin::new(&mut counter).poll(&mut cx);

    let mut moved = counter; // Moved away!
    let _ = Pin::new(&mut moved).poll(&mut cx);
}
```

It's possible. There's only a number inside `Counter`, so moving it does no harm.

If we switch to a `Future` produced by an `async fn`, writing it the same way is refused:

```rust,compile_fail
use std::pin::Pin;
use std::task::{Context, Waker};

async fn something() {}

async fn greet() {
    let name = String::from("Ming");
    let r = &name;
    something().await;
    println!("{}", r);
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut future = greet();
    let _ = Pin::new(&mut future).poll(&mut cx); // Error
}
```

The compiler doesn't even allow the first `poll`, because when it's pinned this way, there's still a chance to move it away afterwards. How does it know which ones are fine and which aren't? The next two episodes explain that.

## Recap

- A move changes the location of a value.
- The state machine of an `async fn` may have a field that points to another of its own fields, which becomes a dangling pointer after a move.
- So once a `Future` has started being `poll`ed, it can't be moved anymore.
