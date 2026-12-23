# `mpsc`

## Goal of This Episode

Have threads work together by passing messages.

## Main Text

So far, everyone has shared the same data and taken turns using it. There's another idea: **don't share the data, pass it along**.

It's like a restaurant. The waiters send orders to the kitchen, and the kitchen makes them in order. Nobody has to fight over the same slip of paper.

```rust,editable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    let kitchen = thread::spawn(move || {
        for order in rx {
            println!("The kitchen starts making: {}", order);
        }
        println!("No more orders, so the kitchen takes a break");
    });

    tx.send(String::from("curry")).expect("The kitchen is closed");
    tx.send(String::from("ramen")).expect("The kitchen is closed");
    drop(tx); // Tell the kitchen that there won't be any more

    kitchen.join().expect("The thread failed");
}
```

A pipe like this is called a **channel**. `mpsc::channel()` returns its two ends:

- `tx` (transmitter): the sending end, where you put things in with `send`.
- `rx` (receiver): the receiving end, where you take things out with `recv`. If there's nothing there, it stops and waits.

Going through `rx` with `for` keeps calling `recv` until the end.

### Ownership Goes Along Too

`send(order)` sends ownership over. After that, the original thread can no longer use it. The data has only one owner at any time, so no lock is needed, and a data race can't possibly happen.

### Many Senders

mpsc is short for multiple producer, single consumer: there can be **many sending ends**, but only **one receiving end**.

```rust,editable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * i).expect("Nobody is receiving");
        });
    }
    drop(tx); // We must let go of the one we're holding too

    let sum: i32 = rx.iter().sum();
    println!("{}", sum); // 14
}
```

### When Does It End?

Once **all the senders have been cleaned up** and everything has been taken out, the receiver knows that there won't be any more. The `for` loop ends, and `recv()` returns an `Err`.

That's why both examples above have a `drop(tx)`. If you forget it, you're still holding a sender yourself, and the receiver waits forever. This is the most common mistake with channels.

The other way around, if the receiver is gone, `send` returns an `Err`.

### How to Choose

- If the work can be split into stations, with things handed to the next one: use a channel.
- If everyone needs to read and write the same state over and over: use a `Mutex`.

`mpsc::channel()` has no limit on how much it holds, so if things are sent too fast, they keep piling up. `mpsc::sync_channel(10)` holds at most 10, and when it's full, the sender has to wait.

## Recap

- A channel passes things along instead of sharing them, and `send` hands over ownership.
- `mpsc` can have many senders, but only one receiver.
- The receiver only ends after all the senders are cleaned up, so remember to let go of the `tx` you're holding.
