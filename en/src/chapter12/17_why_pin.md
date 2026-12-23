# Why `poll` Needs `Pin`

## Goal of This Episode

Understand what `Pin<&mut Self>` protects.

## Main Text

`poll` needs to change the state machine, so it needs a `&mut`. But as soon as you have an ordinary `&mut T`, there's a way to move the value inside it away:

```rust,editable
fn main() {
    let mut a = String::from("A");
    let mut b = String::from("B");
    std::mem::swap(&mut a, &mut b); // With just a &mut, the two values have been swapped
    println!("{} {}", a, b);
}
```

`mem::swap` exchanges the contents of two locations, and `Option::take` takes the value inside away. These are all moves.

So we need a kind of `&mut` that "**can make changes, but can't move the whole value away**". That's `Pin<&mut T>`.

### How Does It Do That?

There's nothing particularly magical about `Pin`. It's just a `struct` that wraps a pointer and then **doesn't let you get the `&mut T` inside**. If you can't get a `&mut T`, you can't call `swap` or `take`.

What it guarantees is that a value, **once pinned, won't move again until it's cleaned up**. So there are two places to guard:

1. **When it's pinned**: no other way may be left for you to move it afterwards.
2. **After it's pinned**: an ordinary `&mut T` can't be handed out.

`Box::pin(future)` meets the first point: it takes ownership of `future` and puts it on the heap, and there's no longer any other variable outside that can touch it.

`Pin::new(&mut future)` from the previous episode doesn't. It only borrows for a moment, and after the borrow ends, you still have the variable `future` in your hands and can move it at any time.

### What Can You Do with It?

Once you have a `Pin`, you can:

- Read the value inside, because reading doesn't move it.
- Reborrow another `Pin<&mut T>` with `as_mut()`, which is how you can `poll` many times.
- Call `poll`.

### What's Pinned Is the Value, Not the Pointer

This is the easiest part to misunderstand. The pointer `Pin<Box<T>>` **itself** can be moved:

```rust,editable
fn main() {
    let a = Box::pin(String::from("hello"));
    println!("The value is at {:p}", &*a);

    let mut list = Vec::new();
    list.push(a); // Moved into the Vec
    let b = list.pop().expect("It's empty");
    println!("The value is at {:p}", &*b); // Still the same location
}
```

It's the pointer that's moved back and forth, while the value on the heap never moves from beginning to end. So our executor can put a `Pin<Box<dyn Future>>` into a `Task`, or onto a list, without any problem.

### You Won't Normally Touch This

When you use Tokio and `.await`, all of this has already been taken care of. If you really need to write a complicated `Future` yourself and pin the fields inside it too, you can use the `crate` called `pin-project`, which generates safe code for you.

## Recap

- With an ordinary `&mut T`, you can move the value away with things like `mem::swap`.
- `Pin<&mut T>` doesn't let you simply get a `&mut T`, and guarantees that the value won't move again after it's pinned.
- What `Pin` holds in place is the value the pointer points to; the pointer itself can still be moved.
