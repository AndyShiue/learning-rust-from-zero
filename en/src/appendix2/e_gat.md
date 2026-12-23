# GAT

## Goal of This Episode

Let an associated type have parameters.

## Main Text

> Supplements the associated types in Chapter 5.

`Iterator` is defined like this:

```rust,ignore
trait Iterator {
    type Item;
    fn next(&mut self) -> Option<Self::Item>;
}
```

`Item` is fixed at the time of implementation. What if we want `next` to return something that **borrows from itself**? For example, there may be a buffer inside, and each time we put new content in it and then lend it out for others to look at:

```rust,compile_fail
struct Windows {
    data: Vec<i32>,
    start: usize,
}

impl Iterator for Windows {
    type Item = &mut [i32]; // Error: how long does this reference live?

    fn next(&mut self) -> Option<Self::Item> {
        let window = self.data.get_mut(self.start..self.start + 2);
        self.start += 1;
        window
    }
}

fn main() {}
```

`Item` needs a lifetime, and it should be "**the period for which `self` is borrowed by each call to `next`**", which is different every time. An ordinary associated type has nowhere to write that.

### Associated Types with Parameters

A **GAT** (generic associated type) lets an associated type have parameters too:

```rust,editable
trait LendingIterator {
    type Item<'a>
    where
        Self: 'a;

    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>>;
}

struct Windows {
    data: Vec<i32>,
    start: usize,
}

impl LendingIterator for Windows {
    type Item<'a> = &'a mut [i32];

    fn next<'a>(&'a mut self) -> Option<Self::Item<'a>> {
        let window = self.data.get_mut(self.start..self.start + 2);
        self.start += 1;
        window
    }
}

fn main() {
    let mut windows = Windows { data: vec![1, 2, 3, 4], start: 0 };

    while let Some(window) = windows.next() {
        window[1] += window[0]; // The data inside can be changed directly
        println!("{:?}", window);
    }
}
```

`Item<'a>` is no longer a fixed type, but "give me an `'a`, and I'll give you a type". Each time, `next` uses the `'a` for which `self` is borrowed this time to produce the return type.

`where Self: 'a` means: since something is borrowed from `Self` for as long as `'a`, `Self` must itself live at least as long as `'a`.

### You Can Only Borrow One at a Time

This kind of iterator is called a **lending iterator**. Because what's borrowed is `self`, you can't ask for the next one while the previous one is still in use:

```rust,ignore
let a = windows.next();
let b = windows.next(); // Error: a is still borrowing
println!("{:?} {:?}", a, b);
```

This is exactly what we want. The two windows overlap, and if they existed at the same time, there would be two mutable references pointing to the same element.

An ordinary `Iterator` doesn't have this restriction. `collect` needs to have all the elements at the same time, so a lending iterator can't use `collect`.

The parameter can also be a type or a `const`, as in `type Buffer<T>`, but lifetimes are still the most common.

## Recap

- A GAT is an associated type with generic parameters.
- It's most often used to express that "what's returned borrows `self` for this call".
- `where Self: 'a` guarantees that `Self` lives long enough.
