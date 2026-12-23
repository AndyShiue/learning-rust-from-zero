# A Brief Introduction to DSTs

## Goal of This Episode

See why there's always a `&` in front of `str`, and what `?Sized` is.

## Main Text

> Supplements Chapter 5. This episode is rather abstract, so don't worry if you don't get it the first time.

### Some Types Don't Have a Fixed Size

Variables live on the stack, so how much space they take must be known at compile time. An `i32` is 4 bytes, and an `[i32; 3]` is 12.

But `str` is "a piece of text", which could be 5 bytes or 50,000. `[i32]` is "a row of integers", without saying how many. A type like this, whose size isn't known at compile time, is called a **DST** (dynamically sized type).

```rust,compile_fail
fn main() {
    let s: str = *"hello"; // Error: unknown how much space to set aside
}
```

So they can't go directly into a variable. They can only be behind some kind of reference or pointer: `&str`, `&[i32]`, `Box<str>`, `Rc<[i32]>`.

### The Reference Carries the Length

The size of a `&str` is fixed, because it only records "where it starts" and "how long it is", regardless of how long the actual text is:

```rust,editable
fn main() {
    println!("{}", size_of::<&i32>());      // 8, just the location
    println!("{}", size_of::<&[i32; 3]>()); // 8, the length is already in the type
    println!("{}", size_of::<&[i32]>());    // 16, the location plus the length
    println!("{}", size_of::<&str>());      // 16
}
```

(`size_of` tells you the size of a type. These are the results on a 64-bit computer.)

A pointer that carries extra information is called a **fat pointer**.

### `Sized` and `?Sized`

"The size is known at compile time" is expressed by a `trait` called `Sized`. The compiler adds it for you automatically, and you don't implement it yourself.

In fact, a generic `T` always secretly carries this condition:

```rust,ignore
fn show<T>(x: T)
// is the same as
fn show<T: Sized>(x: T)
```

This makes sense: to put `x` into a parameter, its size must of course be known. But if the parameter is a `&T`, that isn't necessary. In that case, you can use `?Sized` to **remove** the condition:

```rust,editable
use std::fmt::Display;

fn show<T: Display + ?Sized>(x: &T) {
    println!("{}", x);
}

fn main() {
    show(&5);
    show("Hello"); // T is str
}
```

`?Sized` reads as "may or may not have `Sized`". Ordinary bounds add requirements; this is the only one that **relaxes** one. Delete `+ ?Sized` and run it again, and `show("Hello")` no longer compiles.

### Looking Back at Earlier Definitions

Some definitions in Chapter 5 were simplified. The real versions all have an extra `?Sized`:

```rust,ignore
trait Deref {
    type Target: ?Sized;
    fn deref(&self) -> &Self::Target;
}

enum Cow<'a, B: ToOwned + ?Sized> {
    Borrowed(&'a B),
    Owned(B::Owned),
}
```

Associated types are required to have `Sized` by default too. The `Target` of `String` is `str`, a DST, so the requirement has to be relaxed. It's the same for `Cow<'a, str>`. They both keep the DST behind a `&`, so there's no problem.

`Self` in a `trait` is exactly the opposite: by default it **doesn't** require `Sized`, so you can implement a `trait` for `str`. Only those that return `Self` directly, like `Clone`, are written as `trait Clone: Sized`.

### Why Is `&mut str` So Rare?

`&mut [i32]` is very useful, since you can change every position. But `&mut str` has almost no use. Characters take up different numbers of bytes, so replacing one with another may change the length, and a slice can't change its length. That's why we use `String` for changing text.

## Recap

- `str` and `[T]` are DSTs. Their size isn't known at compile time, so they can only be behind pointers such as `&` and `Box`.
- A pointer to one of them carries the length as well, and is called a fat pointer.
- A generic `T` must have `Sized` by default, which `?Sized` can relax.
