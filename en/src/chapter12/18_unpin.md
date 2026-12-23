# `Unpin`

## Goal of This Episode

Get to know the marker for "it's fine to move me".

## Main Text

### Most Types Aren't Bothered by Moves at All

`i32`, `String`, `Vec`, and the `struct`s you write yourself have no pointers to themselves inside, so they can be moved anywhere without a problem. For them, the restrictions of `Pin` are entirely unnecessary.

So Rust has a marker called **`Unpin`**, which means "**moving won't break me, so `Pin` doesn't have to worry about me**".

Like `Send` and `Sync`, it's added automatically: if all the fields are `Unpin`, the whole type is `Unpin`. Nearly every type has it.

```rust,editable
fn check<T: Unpin>(_: T) {
    println!("It's fine to move");
}

fn main() {
    check(42);
    check(String::from("hi"));
    check(vec![1, 2, 3]);
}
```

The main exceptions are the `Future`s produced by `async fn`s and `async` blocks:

```rust,compile_fail
fn check<T: Unpin>(_: T) {}

async fn hello() {}

fn main() {
    check(hello()); // Error
}
```

There's actually nothing in `hello`, so it can't possibly be self-referential. But the compiler doesn't tell them apart one by one; it treats **all** of them as things that can't be moved.

### The Restrictions Disappear

If a type is `Unpin`, both restrictions from the previous episode are lifted:

```rust,editable
use std::pin::Pin;

fn main() {
    let mut n = 10;
    let mut pinned = Pin::new(&mut n); // Pin::new can be used

    *pinned = 100;                           // Can be changed directly
    let normal: &mut i32 = pinned.get_mut(); // Can get an ordinary &mut back
    *normal += 5;

    println!("{}", n);
}
```

- **`Pin::new`** only accepts types that are `Unpin`. That's why it worked for the `Counter` two episodes ago, but not for `greet()`.
- **Direct changes** and **`get_mut`** are also only available for types that are `Unpin`.

This also explains why we could write `self.started = true` directly in `Delay`, and use `self.get_mut()` in `Read`. Their fields are all perfectly ordinary, so they're automatically `Unpin`.

### Putting It in Order

| | Types that are `Unpin` | `Future`s produced by `async` |
|---|---|---|
| Examples | `i32`, `String`, `Delay` | `greet()`, `async { ... }` |
| Can they be moved after being pinned? | Yes, they won't break anyway | No |
| How do you pin them? | `Pin::new(&mut x)` | `Box::pin(x)`, or `pin!` from the next episode |

The name `Unpin` is easy to mix up. It doesn't mean "hasn't been pinned yet", but "it makes no difference whether I'm pinned or not".

## Recap

- `Unpin` means that moving won't break it. Nearly every type has it, and it's added automatically.
- `Future`s produced by `async` aren't `Unpin`.
- `Pin::new` and `get_mut` can only be used on types that are `Unpin`.
