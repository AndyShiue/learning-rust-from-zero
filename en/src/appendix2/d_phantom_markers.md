# `PhantomData` and `PhantomPinned`

## Goal of This Episode

Use fields that take up no space to tell the compiler something extra.

## Main Text

> Supplements the generics in Chapter 5, `Send` / `Sync` in Chapter 10, and `Pin` in Chapter 12.

### Generic Parameters That Aren't Used

Users and articles are both numbered, and it's easy to mix up the numbers. We'd like to have different types for them:

```rust,compile_fail
struct Id<T> { // Error: T isn't used
    value: u64,
}

fn main() {}
```

`T` is just a label, and there's no need to really store a `T`. But the compiler doesn't accept a generic parameter that isn't used, because it doesn't know how to treat `T`. For example, it couldn't determine the variance from the previous episode.

This is when you put a `PhantomData<T>` in it:

```rust,editable
use std::marker::PhantomData;

struct User;
struct Article;

struct Id<T> {
    value: u64,
    kind: PhantomData<T>,
}

impl<T> Id<T> {
    fn new(value: u64) -> Self {
        Self { value, kind: PhantomData }
    }
}

fn show_user(id: Id<User>) {
    println!("User {}", id.value);
}

fn main() {
    show_user(Id::new(7));

    let article: Id<Article> = Id::new(7);
    println!("Article {}", article.value);
    // show_user(article); // Different type, compile error

    println!("Takes up {} bytes", size_of::<Id<User>>()); // 8, the same as a u64
}
```

A phantom is a ghost. `PhantomData<T>` tells the compiler: "**Please treat me as if I had a `T` inside.**" It takes up no space at all, and only exists at compile time.

### Affecting `Send` and `Sync`

"As if I had a `T`" includes `Send` and `Sync` too. So you can use it to **forbid** a type from crossing threads.

The executor in Chapter 12, Episode 12 has this need. `spawn` remembers the current thread, which is the one that will be woken up later, while `block_on` puts the current thread to sleep. If you `spawn` first and then move the executor to another thread to `block_on` there, the wrong one is woken up, and it may sleep forever. But all its fields are `Send`, so the compiler doesn't stop you.

Adding a phantom field is enough (this is a simplified version):

```rust,compile_fail
use std::marker::PhantomData;
use std::rc::Rc;
use std::thread::{self, Thread};

struct Executor {
    thread: Thread,
    _local: PhantomData<Rc<()>>, // As if there were an Rc
}

fn main() {
    let executor = Executor { thread: thread::current(), _local: PhantomData };
    thread::spawn(move || {
        let executor = executor; // Error: not Send
        executor.thread.unpark();
    });
}
```

`Rc` is neither `Send` nor `Sync`, so `Executor` no longer is either. From now on, moving it to another thread fails to compile.

### `PhantomPinned`

Chapter 12, Episode 18 said that if all the fields are `Unpin`, the whole type is automatically `Unpin`. If you've used `unsafe` to write a type that points to itself, it can't be moved, so this automatically added marker has to be removed. The way to do that is to put in a `PhantomPinned`:

```rust,compile_fail
use std::marker::PhantomPinned;

struct SelfPointing {
    data: String,
    _pin: PhantomPinned,
}

fn check<T: Unpin>(_: T) {}

fn main() {
    check(SelfPointing { data: String::from("hi"), _pin: PhantomPinned }); // Error
}
```

It's just a marker, and **doesn't actually pin the value**. Before it's pinned, the value can still be moved freely. To pin it, you still need `Box::pin` or `pin!`.

## Recap

- `PhantomData<T>` makes the compiler treat the type as if it had a `T` inside, without taking up any space.
- It can be used to label types, and also affects variance, `Send`, and `Sync`.
- `PhantomPinned` keeps a type from automatically becoming `Unpin`.
