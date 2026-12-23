# The Borrowing Rules

## Goal of This Episode

Understand the limits on borrowing at the same time, and what problems they prevent.

## Main Text

### No Changes While Someone Is Looking

```rust,compile_fail
fn main() {
    let mut s = String::from("Hello");
    let r = &s;
    s.push_str(", nice to meet you"); // Error: r is still looking
    println!("{}", r);
}
```

We're only adding a few words to the end, so why isn't that allowed?

Remember that a `String` **may move house** when it grows? If there isn't enough space, it asks for a larger piece, moves the contents over, and gives back the old one. But `r` recorded the original location. If the contents did move, `r` could end up looking at memory that no longer belongs to us.

Whether it moves can only be known by running the program. Rather than leaving it to luck, Rust simply lays down this rule:

> At any one time, you can only have one of the following:
> - **Many** `&`s, with everyone looking together.
> - **One** `&mut`, with one person making changes.

Many people can read a notice in a library at the same time, but when someone wants to change it, everyone else has to step away first.

So two `&mut`s at the same time aren't allowed either:

```rust,compile_fail
fn main() {
    let mut s = String::from("Hello");
    let a = &mut s;
    let b = &mut s; // Error: a is still in use
    a.push('!');
    b.push('?');
}
```

If two people were allowed to make changes at once, one could be moving house while the other is writing, and there would be no telling what happens.

### When Does a Borrow End?

Not at the end of the braces, but at **its last use**:

```rust,editable
fn main() {
    let mut s = String::from("Hello");

    let r = &s;
    println!("{}", r); // The last use of r, so the borrow ends here

    s.push('!'); // Nobody is looking anymore, so we can change it
    println!("{}", s);
}
```

Compared with the first example, all we did was move the `println!` up. When you hit this kind of error, look for this first: who's still using that reference further down? Could they finish with it earlier?

### You Can't Give Away What's Lent Out

```rust,compile_fail
fn main() {
    let s = String::from("Hello");
    let r = &s;
    let t = s; // Error: r is still needed, so s can't be moved away
    println!("{} {}", r, t);
}
```

The reason is the same. Once the value has a new owner, that owner might clean it up at any time, and `r` would be left with nothing.

### You Can't Take What You've Borrowed

```rust,compile_fail
struct Robot {
    name: String,
}

fn main() {
    let robot = Robot { name: String::from("Tin") };
    let r = &robot;
    let name = r.name; // Error: can't take name out of something borrowed
    println!("{}", name);
}
```

`r` is only borrowing, so it has no right to move the `String` out; otherwise, `robot` would have a piece missing. If you need it, you can keep borrowing with `&r.name`, or make a copy with `r.name.clone()`. If the field is a `Copy` type such as `i32`, it's copied automatically, and this problem doesn't come up.

### A Reference Can't Outlive the Value

```rust,compile_fail
fn main() {
    let r;
    {
        let s = String::from("Hello");
        r = &s;
    } // s is cleaned up here
    println!("{}", r); // Error: what r points to is already gone
}
```

When `s` leaves the braces, the string is cleaned up, but `r` still has its location. A reference that points to something that has disappeared is called a **dangling reference**.

The same thing happens with functions:

```rust,compile_fail
fn make() -> &String { // Error: it can't say whom this is borrowed from
    let s = String::from("Hello");
    &s // s is about to be cleaned up
}
#
# fn main() {}
```

`make` takes no parameters, so there's nothing from outside to borrow. All it could lend is the `s` it created itself, and `s` is cleaned up when the function ends. The compiler can tell there's a problem just from `-> &String` on the first line.

To hand data created inside a function to the outside, you have to hand over **ownership**: return the `String` itself rather than a borrow of it.

How does the compiler decide whether a reference is still valid? That has to do with **lifetimes**, which Chapter 5 introduces properly.

### Summing Up: The Rules All Prevent the Same Thing

Put them side by side, and you'll see that all the rules guarantee this: **what a reference points to is certain to be there when you use it, and hasn't been changed behind your back**. There's no need to memorize them. Ask yourself, "if I do this, could the reference be left with nothing?", and you can usually guess the answer.

## Recap

- At any one time, you can have many `&`s **or** one `&mut`, but not both.
- A borrow lasts until the **last use** of the reference.
- While a value is borrowed, it can't be moved, and you can't move anything that isn't `Copy` out of a reference.
- A reference can't outlive the value it points to.
