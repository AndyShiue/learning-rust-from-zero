# `Rc` Cycles and `Weak`

## Goal of This Episode

See why `Rc`s pointing at each other are never cleaned up, and how to avoid it.

## Main Text

> Supplements Chapter 5.

### Neither Lets Go

The rule for `Rc` is that the data is cleaned up only when the last owner leaves. What if A owns B, and B also owns A?

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

struct Person {
    name: String,
    friend: RefCell<Option<Rc<Person>>>,
}

impl Drop for Person {
    fn drop(&mut self) {
        println!("Cleaning up {}", self.name);
    }
}

fn main() {
    let a = Rc::new(Person { name: String::from("A"), friend: RefCell::new(None) });
    let b = Rc::new(Person { name: String::from("B"), friend: RefCell::new(None) });

    *a.friend.borrow_mut() = Some(Rc::clone(&b));
    *b.friend.borrow_mut() = Some(Rc::clone(&a));

    println!("A has {} owners", Rc::strong_count(&a)); // 2
    println!("main is ending");
}
```

When you run it, you won't see "Cleaning up A" or "Cleaning up B". At the end of `main`, the variables `a` and `b` are gone, but the two people are still holding on to each other. Both counts are still 1, so neither is cleaned up.

This is called a **reference cycle**, and memory that isn't cleaned up is called a **memory leak**. It doesn't make the program go wrong, but if it keeps happening, more and more memory gets used. Delete either of the `borrow_mut` lines, and both will be cleaned up.

### `Weak`: Knows Where It Is, but Doesn't Own It

The solution is to make one of the directions "not count as an owner". `Weak` is that kind of reference:

```rust,editable
use std::rc::{Rc, Weak};

fn main() {
    let a = Rc::new(String::from("data"));
    let w: Weak<String> = Rc::downgrade(&a);

    println!("There is {} owner", Rc::strong_count(&a)); // 1, w doesn't count

    if let Some(data) = w.upgrade() {
        println!("Still here: {}", data);
    }

    drop(a);
    println!("{:?}", w.upgrade()); // None, already cleaned up
}
```

- `Rc::downgrade(&a)`: creates a `Weak` from an `Rc`.
- `w.upgrade()`: when you want to use it, try to change it back into an `Rc`. The data may be gone already, so it returns an `Option`. The `Rc` you get back counts as an owner too, so the data won't suddenly disappear while you're using it. When you're done and let go, the count goes down again.

In terms of keys: an `Rc` is a key, and the house won't be torn down as long as someone still holds one. A `Weak` is just a note with the address on it. When you want to go in, you have to ask first whether the house is still there.

### Decide Who Owns Whom

The most common example is tree-shaped data. A folder owns the files inside it, and a file would like to know which folder it's in:

```rust,editable
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Folder {
    name: String,
    files: RefCell<Vec<Rc<File>>>, // Owns them
}

struct File {
    name: String,
    parent: Weak<Folder>, // Just knows about it
}

impl Drop for Folder {
    fn drop(&mut self) {
        println!("Cleaning up folder {}", self.name);
    }
}

impl Drop for File {
    fn drop(&mut self) {
        println!("Cleaning up file {}", self.name);
    }
}

fn main() {
    let folder = Rc::new(Folder { name: String::from("photos"), files: RefCell::new(vec![]) });
    let file = Rc::new(File { name: String::from("cat"), parent: Rc::downgrade(&folder) });
    folder.files.borrow_mut().push(Rc::clone(&file));

    if let Some(p) = file.parent.upgrade() {
        println!("{} is inside {}", file.name, p.name);
    }
}
```

The principle is: **use `Rc` going down, and `Weak` going up**. As long as "ownership" doesn't go around in a circle, everything is cleaned up. A list in which each link knows its neighbors on both sides is done the same way: `Rc` for the next one and `Weak` for the previous one.

When designing, first ask: "When A disappears, should B disappear with it?" If so, A owns B. For the other direction, use `Weak`.

## Recap

- `Rc`s that own each other form a cycle and are never cleaned up.
- A `Weak` doesn't count as an owner, and is created with `Rc::downgrade`.
- `upgrade()` returns `Option<Rc<T>>`, because the data may already be gone.
- Use `Rc` for the upper level owning the lower one, and `Weak` for the lower level pointing back up.
