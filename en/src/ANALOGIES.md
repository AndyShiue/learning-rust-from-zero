# Analogies Used in the Tutorial

> This is reference material for the AI tutor. See `GUIDE.md` for how to use it.

When you want to use an analogy, first see whether there's already one here, since the reader will be more familiar with it. If they haven't reached that episode yet, don't use it.

Analogies only help. First make the thing itself clear. If you think of one that's closer to the reader's own life, you can use that too, but tell them where it isn't quite the same.

## The Keychain and the Safe (4.1–4.2)

This is the most important analogy in the whole tutorial. A value is a keychain, which only one person can hold. When the person holding it leaves, the safe is returned automatically. After 4.2, you can be more precise: the keychain is the value on the stack, the key is a location, the safe is the data on the heap, and the charms on the keychain are data carried along directly, such as an `i32`.

## Moves (4.4)

Handing the whole keychain to someone else, so that you have nothing left in your hands.

## `Clone` (4.6)

Getting a new keychain that works just as well, and making sure that nothing goes wrong. It doesn't have to mean renting a new safe; with `Rc`, it doesn't.

## `Copy` (4.7)

A keychain with only charms and no keys, so it does no harm however many copies there are.

## `trait`s (4.5)

A spec sheet that says what a type with this ability has to provide.

## Slices and `&str` (2.13, 2.15)

A window. The things stay where they are, and you only look at part of them through the window.

## `Box` (5.28)

One key, one safe.

## `Rc` (5.29)

Having several keys made for the same safe, with a counter on the safe. The safe is only returned when the last key is gone.

## `Weak` (9.11)

A note with an address on it. Holding the note doesn't keep the house from being torn down, and before you go in, you have to check that the house is still there.

## Iterators (6.8)

A bookmark in a book. It remembers how far you've read, and gives you the next page each time.

## `Mutex` (10.8)

A restroom with only one key. You take the key first and put it back when you're done, while everyone else waits in line.

## Channels (10.11)

In a restaurant, the waiters send orders to the kitchen, and nobody has to fight over the same slip of paper.

## Why We Need `async` (12.2)

While the coffee is dripping, a clerk in a coffee shop takes the next customer's order, which is concurrency. Hiring several clerks who each make coffee is parallelism.

## Polling Nonstop (12.7)

A child who keeps asking, "Are we there yet? Are we there yet?"

## `Semaphore` (12.24)

The number tags at the entrance of a parking lot. You need one to get in, and you give it back when you leave.
