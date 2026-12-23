# `Deref`

## Goal of This Episode

See why using a smart pointer feels just like using what's inside it.

## Main Text

In the previous episode, `b.wall` was an `Rc<String>`, not a `String`, but we could print it directly. We can also call `String`'s methods on it directly:

```rust,editable
use std::rc::Rc;

fn main() {
    let s = Rc::new(String::from("hello"));
    println!("{}", s.len()); // 5, and this is a String method
}
```

This is thanks to `Deref`. The ability it describes is: **you can go through me and borrow what's inside**.

```rust,ignore
trait Deref {
    type Target; // The type of what's inside
    fn deref(&self) -> &Self::Target;
}
```

The `Target` of `Rc<String>` is `String`, so you can borrow a `&String` from it. With this ability, Rust helps out automatically in three places.

### 1. `*`

`*x` means "go through `x` to find the value inside". For `Rc` and `Box`, it works the same as it does for a reference:

```rust,editable
fn main() {
    let b = Box::new(5);
    println!("{}", *b + 1); // 6
}
```

The compiler treats `*b` as `*(b.deref())`.

### 2. Calling Methods with `.`

When Rust can't find a method, it looks further in, layer by layer. For `s.len()`, it first checks whether `Rc` has a `len`. It doesn't, so Rust looks at the `String` inside, and there it is.

If both layers have a method with the same name, **the outer layer wins**. `rc.clone()` uses the `clone` of `Rc`, not that of the `String` inside. If you want the latter, write `(*rc).clone()`.

### 3. Automatic Conversion When Passing Arguments

```rust,editable
use std::rc::Rc;

fn greet(name: &str) {
    println!("Hello, {}", name);
}

fn main() {
    let a = String::from("Ming");
    let b = Rc::new(String::from("Hua"));
    greet(&a); // &String → &str
    greet(&b); // &Rc<String> → &String → &str
}
```

A `&str` is needed, but what we have is a `&Rc<String>`, so Rust goes through one layer after another until the type fits. This is called **deref coercion**.

Chapter 4, Episode 12 said that `&String` automatically becomes `&str`, and this is how: the `Target` of `String`'s `Deref` is `str`. It's for the same reason that a `Vec<T>` can be used as a `&[T]`.

### `DerefMut`: Going Through to Make Changes

`Deref` only gives you a `&`. To go through and **change** something, you need `DerefMut`:

```rust,ignore
trait DerefMut: Deref {
    fn deref_mut(&mut self) -> &mut Self::Target;
}
```

`Box` has it, because there's only one key. `Rc` doesn't, because others may still be looking.

```rust,editable
fn main() {
    let mut b = Box::new(String::from("Hell"));
    b.push('o'); // Goes through the Box to change the String inside
    *b = format!("{}!", b);
    println!("{}", b); // Hello!
}
```

### You Can Borrow, but Not Move Out

What `Deref` gives you is a reference, so you can't move out what's inside, unless it's `Copy`. `let s = *rc;` doesn't work for an `Rc<String>`.

`Box` is the only exception. It's the sole owner, so moving the value out affects nobody else, and Rust specially allows `let s = *b;` to take the value out of the safe.

## Recap

- `Deref` means "you can go through me and borrow what's inside".
- Rust uses it automatically for `*`, for calling methods with `.`, and for passing references.
- `&String` becoming `&str` is deref coercion.
- `DerefMut` is for making changes; `Box` has it and `Rc` doesn't.
- You can only borrow through `Deref`; `Box` is a special case, where `*` can move the value out.
