# `Drop`

## Goal of This Episode

See what happens when a value is cleaned up, and how to add something of your own.

## Main Text

The next few episodes introduce various **smart pointers**, which manage safes in different ways. Before that, let's take a proper look at how a safe gets returned.

### Doing Something Extra During Cleanup

The `Drop` `trait` lets you run code when a value is cleaned up:

```rust,editable
struct Door {
    name: String,
}

impl Drop for Door {
    fn drop(&mut self) {
        println!("Closing the {}", self.name);
    }
}

fn main() {
    let _front = Door { name: String::from("front door") };
    let _back = Door { name: String::from("back door") };
    println!("Inside the house");
}
```

Nobody calls `drop`, but when we leave `main`, both doors are closed. Moreover, **whatever was created last is cleaned up first**: the back door is closed before the front door. That's because later things may have borrowed from earlier ones, so they must be put away first.

`String` and `Vec` rely on `Drop` to give back their space on the heap. It isn't only about memory: closing files and ending network connections are also handled automatically this way. So even if a function has several `return`s, or leaves halfway through with `?`, nothing is forgotten.

### What's Inside Is Cleaned Up Too

When Rust cleans up a `struct`, it first runs the `struct`'s own `Drop` (if there is one), and then cleans up each of its fields in order. So a `struct` containing a `String` doesn't need you to write anything; the string inside is given back as well.

### Cleaning Up Early: `drop(value)`

```rust,editable
struct Door {
    name: String,
}

impl Drop for Door {
    fn drop(&mut self) {
        println!("Closing the {}", self.name);
    }
}

fn main() {
    let door = Door { name: String::from("fridge") };
    println!("Taking out the milk");
    drop(door);
    println!("Drinking it slowly");
}
```

`drop(door)` is an ordinary function, found in the prelude. What it does is amusingly simple:

```rust,ignore
fn drop<T>(_x: T) {}
```

It takes ownership and then does nothing. When the function ends, `_x` goes out of scope, and the value is cleaned up.

You can't write `door.drop()` directly. That would only run the cleanup action, while `door` itself would still be there, so it would be cleaned up a second time when leaving the scope. Rust doesn't allow such a call.

### With `Drop`, a Value Can't Be Taken Apart

Once a type implements `Drop`, you can't move a single field out of it, because the cleanup still needs the complete `self`. You can borrow a field, or move the whole value away.

## Recap

- By implementing `Drop`'s `drop` method, you can run code when a value is cleaned up.
- Values are cleaned up in the reverse of the order in which they were created, and their fields are cleaned up along with them.
- Use `drop(value)` to clean up early; you can't call the `.drop()` method yourself.
- You can't move individual fields out of a type that has `Drop`.
