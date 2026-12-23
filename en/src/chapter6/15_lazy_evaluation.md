# Lazy Evaluation

## Goal of This Episode

Find out when an iterator really gets to work.

## Main Text

```rust,editable
fn main() {
    let nums = vec![1, 2, 3];
    let it = nums.iter().map(|x| {
        println!("Processing {}", x);
        x * 2
    });
    println!("The map has been written");

    let result: Vec<i32> = it.collect();
    println!("{:?}", result);
}
```

Try running it. "The map has been written" appears **first**, and only then does the processing begin.

`map` merely makes a note of "multiply by 2 later", without doing any work. It doesn't start until someone comes asking for results. This is called **lazy evaluation**.

So the methods come in two kinds:

- **Just making a note**: `map`, `filter`, `take`, `zip`... These return another iterator.
- **Actually doing the work**: `collect`, `sum`, `count`, `for`... These keep calling `next`.

If you only write `nums.iter().map(...);`, nothing happens at all, and the compiler warns you that you've forgotten to use it.

### One at a Time

```rust,editable
fn main() {
    let found: Vec<i32> = (1..=6)
        .filter(|x| {
            println!("Checking {}", x);
            x % 2 == 0
        })
        .map(|x| {
            println!("  Multiplying {}", x);
            x * 10
        })
        .take(2)
        .collect();
    println!("{:?}", found); // [20, 40]
}
```

Look at the order of the output. It doesn't check all 6 first and then multiply them together; instead, **each one goes all the way through before the next begins**. And once it has two, it stops: 5 and 6 are never even checked.

Imagine `collect` standing at the very end, asking for one. `take` asks `map`, `map` asks `filter`, and `filter` asks `1..=6`. Things are **pulled** along, and if nobody asks, nobody does anything.

That's why no temporary `Vec` is needed in between, and however many methods you chain, the data is only gone through once.

### What It Looks Like Inside

Each method wraps up the previous iterator inside itself, like nesting dolls. `Map` looks roughly like this:

```rust,editable
struct MyMap<I, F> {
    inner: I, // The layer inside
    f: F,     // The processing to do
}

impl<I, F, B> Iterator for MyMap<I, F>
where
    I: Iterator,
    F: FnMut(I::Item) -> B,
{
    type Item = B;

    fn next(&mut self) -> Option<B> {
        let x = self.inner.next()?; // Ask the inside for one; if there are none, we're done
        Some((self.f)(x))           // Process it and hand it over
    }
}

fn main() {
    let doubled = MyMap { inner: 1..=3, f: |x| x * 2 };
    println!("{:?}", doubled.collect::<Vec<_>>()); // [2, 4, 6]
}
```

`I::Item` is "the `Item` of the iterator `I`". `f` is a field and not a method, so it needs parentheses, as in `(self.f)(x)`, which means to take out the field first and then call it.

Generics, `trait` bounds, associated types, closures, and `?` are all things we've learned. The iterators in the standard library don't use any secret weapons.

### Endless Iterators

Since things are only made when they're asked for, an iterator can go on forever:

```rust,editable
fn main() {
    let v: Vec<i32> = (1..).filter(|n| n % 7 == 0).take(3).collect();
    println!("{:?}", v); // [7, 14, 21]
}
```

`1..` keeps counting forever, but `take(3)` only wants three, so there's no problem. If you forget `take` and just `collect`, the program never ends.

### Is It Slower Than `for`?

No. The compiler unwraps all these layers, and the end result is usually as fast as a loop you'd write yourself. So use whichever is easier to read.

## Recap

- Methods like `map` and `filter` only note down what to do; `collect`, `sum`, and `for` really carry it out.
- One element is processed at a time and goes all the way through before the next, with no collections needed in between.
- That's why there can be endless iterators, used together with `take`.

Congratulations on finishing Chapter 6! 🎉 When you see a long chain of methods now, you should be able to read it from top to bottom like a sentence. Closures and iterators make use of ownership, generics, `trait`s, and lifetimes, so if you can understand them, your foundations are solid. The next chapter turns to something lighter: how to keep a program organized as it grows.
