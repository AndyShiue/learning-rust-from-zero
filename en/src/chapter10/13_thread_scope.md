# A Brief Introduction to `thread::scope`

## Goal of This Episode

Let threads borrow variables from outside directly.

## Main Text

`thread::spawn` requires `'static`, because nobody can be sure how long the new thread will run, so we often have to wrap things in an `Arc`. But a lot of the time, we just want to split the work into a few parts and collect them as soon as they're done.

`thread::scope` guarantees that the threads started inside it **have all ended before we leave**:

```rust,editable
use std::thread;

fn main() {
    let data = vec![1, 2, 3, 4, 5, 6];

    let (left, right) = data.split_at(3); // Cut it in half

    let (a, b) = thread::scope(|s| {
        let h1 = s.spawn(|| left.iter().sum::<i32>());
        let h2 = s.spawn(|| right.iter().sum::<i32>());
        (h1.join().expect("The thread failed"), h2.join().expect("The thread failed"))
    });

    println!("{} + {} = {}", a, b, a + b);
    println!("{:?} is still here", data);
}
```

There's no `Arc` and no `move`; we just borrow. The compiler knows that after `scope` ends, the threads inside are gone, and so are the borrows. Any that weren't `join`ed are waited for automatically.

### You Can Make Changes Too

The borrowing rules are still the same, only now they reach across threads:

```rust,editable
use std::thread;

fn main() {
    let mut data = [1, 2, 3, 4];
    let (left, right) = data.split_at_mut(2);

    thread::scope(|s| {
        s.spawn(|| {
            for x in left {
                *x *= 10;
            }
        });
        s.spawn(|| {
            for x in right {
                *x *= 100;
            }
        });
    });

    println!("{:?}", data); // [10, 20, 300, 400]
}
```

`split_at_mut` cuts out two `&mut` parts that don't overlap, and each of the two threads changes its own. No lock is needed at all. If both wanted to change the same part, the compiler would simply refuse.

### Which One Should You Use?

- To hand out work and carry on after it's done: use `thread::scope`.
- To have a thread keep running independently: use `thread::spawn`.

To process large amounts of data in parallel, take a look at the `crate` called `rayon`. You change `.iter()` to `.par_iter()`, and the work is automatically divided among many threads.

## Recap

- Threads started inside `thread::scope` are certain to end before we leave it.
- So they can borrow variables from outside directly, without `Arc` or `move`.
- The borrowing rules still apply; if the data is split into parts that don't overlap, they can be changed at the same time.

Congratulations on finishing Chapter 10! 🎉 As you've seen, Rust doesn't rely on a special set of rules for multithreading. Instead, it applies ownership, borrowing, `trait`s, and lifetimes in a new place. The next chapter introduces all sorts of advanced language features, so that you can read code that looks a little mysterious.
