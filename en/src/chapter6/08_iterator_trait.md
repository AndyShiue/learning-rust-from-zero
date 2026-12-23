# The `Iterator` `trait`

## Goal of This Episode

Learn what an iterator is, and make one yourself.

## Main Text

An **iterator** is something you can "keep asking for the next one". That's all there is to its specification:

```rust,ignore
trait Iterator {
    type Item; // The type it gives you each time
    fn next(&mut self) -> Option<Self::Item>;
    // Plus dozens of methods that come for free
}
```

Each time you call `next`, you get `Some(the next one)`. When there are no more, you get `None`.

```rust,editable
fn main() {
    let v = vec![10, 20];
    let mut it = v.iter();

    println!("{:?}", it.next()); // Some(10)
    println!("{:?}", it.next()); // Some(20)
    println!("{:?}", it.next()); // None
}
```

`it` has to remember where it has got to, so it must be `mut`. Think of it as a bookmark: `v` is the book, and `it` is the bookmark placed at some page.

### Making Our Own

```rust,editable
struct Countdown {
    n: i32,
}

impl Iterator for Countdown {
    type Item = i32;

    fn next(&mut self) -> Option<Self::Item> {
        if self.n == 0 {
            return None;
        }
        let current = self.n;
        self.n -= 1;
        Some(current)
    }
}

fn main() {
    for i in (Countdown { n: 3 }) {
        println!("{}", i);
    }

    let total: i32 = Countdown { n: 4 }.sum();
    println!("{}", total); // 10
}
```

We only wrote `next`, and now we can go through it with `for`, and we also get `sum` and a whole lot of other methods. These are the default implementations from Chapter 5, Episode 12: as long as something can "give the next one", then summing, counting, and filtering can all be built from that. The next few episodes introduce these methods.

(In the `for` line, `Countdown { n: 3 }` has to be wrapped in parentheses. Otherwise, when the compiler sees the `{`, it would think the body of the loop starts there.)

Notice that there isn't a single `Vec` anywhere. The three numbers are worked out one at a time as they're asked for, and are never all in memory at once.

### Ready-made Iterators

- `1..5` and `1..=5`: a range is itself an iterator.
- `std::iter::repeat(x)`: keeps giving you `x` and never stops.
- `std::iter::from_fn(closure)`: calls the closure each time to decide the next one, so there's no need to define a `struct`.

```rust,editable
fn main() {
    let mut n = 1;
    let powers = std::iter::from_fn(|| {
        n *= 2;
        if n > 100 { None } else { Some(n) }
    });
    for p in powers {
        println!("{}", p); // 2 4 8 16 32 64
    }
}
```

## Recap

- An iterator gives you one item at a time with `next()`, and gives `None` when there are no more.
- To implement `Iterator`, you only need `type Item` and `next`; all the other methods come for free.
- An iterator remembers its current position, so calling `next` needs `&mut`.
