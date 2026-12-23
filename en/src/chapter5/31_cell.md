# `Cell<T>`

## Goal of This Episode

Change data when all you have is a `&`.

## Main Text

Suppose there's a method that takes `&self` and appears only to read data, but you'd like to quietly keep track of how many times it has been called:

```rust,compile_fail
struct Book {
    text: String,
    times_read: i32,
}

impl Book {
    fn read(&self) -> &str {
        self.times_read += 1; // Error: can't make changes through &self
        &self.text
    }
}
#
# fn main() {}
```

Changing it to `&mut self` would solve the problem, but then only one person could read the book at a time. That's a high price to pay for a counter.

`Cell<T>` offers another way:

```rust,editable
use std::cell::Cell;

struct Book {
    text: String,
    times_read: Cell<i32>,
}

impl Book {
    fn read(&self) -> &str {
        self.times_read.set(self.times_read.get() + 1);
        &self.text
    }
}

fn main() {
    let book = Book { text: String::from("Once upon a time"), times_read: Cell::new(0) };
    let a = &book;
    let b = &book;
    println!("{} {}", a.read(), b.read());
    println!("Read {} times", book.times_read.get()); // 2
}
```

- `get()`: gives you a **copy** of the value.
- `set(value)`: puts a new value in.

`book` isn't `mut`, and we only have `&`s, yet it really was changed. This feature, where something "looks unchangeable from the outside, but can be changed on the inside", is called **interior mutability**.

### Why Doesn't This Cause Trouble?

The borrowing rules forbid looking and changing at the same time out of fear that a reference someone is holding will be left pointing at nothing. What `Cell` does is **never give you a reference to what's inside**. `get` gives you a copy, and `set` replaces the whole thing. Since nobody is holding a reference to the inside, replacing it affects no one.

And because `get` has to copy, it only works for `Copy` types, such as numbers and `bool`. You can create a `Cell<String>`, and even `set` it, but there's no `get`.

`Cell` has no extra cost at all; it's as fast as reading and writing directly. It can only be used within a single thread.

By the way, in Episode 29, `Rc` has to add 1 to the count inside `clone(&self)`, where it only has a `&` too. What it uses is precisely `Cell`.

## Recap

- `Cell<T>` lets you change a value even when you only have a `&`.
- `get()` copies it out and `set()` replaces it; `get` only works for `Copy` types.
- It's safe because it never gives you a reference to the inside.
- This feature is called interior mutability.
