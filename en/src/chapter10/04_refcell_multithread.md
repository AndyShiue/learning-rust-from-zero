# `RefCell` under Multithreading

## Goal of This Episode

See why `RefCell` doesn't have `Sync`.

## Main Text

What's special about `RefCell` is **interior mutability**: you can change what's inside even with just a `&`. But then "everyone only has a `&T`, so nobody will change it" no longer holds.

It works by keeping a number inside that says how many times it's currently lent out, and checking it at each borrow. That number is just an ordinary integer. What if two threads call `borrow_mut()` at the same time?

```ignore
A: looks at the count; nobody is borrowing
B: looks at the count; nobody is borrowing
A: records "mutably borrowed" and gets a &mut
B: records "mutably borrowed" and gets a &mut (two &muts!)
```

It's exactly the same problem as adding 1 in the previous episode. There's a gap between checking and recording, and someone else can slip in.

So `RefCell` doesn't have `Sync`, and **several threads can't use it together**:

```rust,compile_fail
use std::cell::RefCell;
use std::thread;

fn main() {
    let data = RefCell::new(5);
    thread::scope(|s| {
        s.spawn(|| *data.borrow_mut() += 1); // Error: RefCell doesn't have Sync
        s.spawn(|| *data.borrow_mut() += 1);
    });
}
```

(`thread::scope` lets threads borrow variables from outside. Episode 13 introduces it.)

### But the Whole Thing Can Be Handed Over

`RefCell` does have `Send` (as long as what's inside has it):

```rust,editable
use std::cell::RefCell;
use std::thread;

fn main() {
    let data = RefCell::new(vec![1, 2]);

    let handle = thread::spawn(move || {
        data.borrow_mut().push(3);
        data // Hand it back when done
    });

    let data = handle.join().expect("The thread failed");
    println!("{:?}", data.borrow());
}
```

Once the whole thing is handed to another thread, only that thread can touch it. With only one thread using it at any time, the count can't get mixed up.

It's the same for `Cell`: it can be handed over, but not used together.

## Recap

- The borrow count of a `RefCell` is an ordinary integer, and two threads checking it at the same time would go wrong.
- So it doesn't have `Sync`, and several threads can't use it at the same time.
- It has `Send`, so the whole thing can be handed to another thread.
