# `ref` Patterns and `match` Ergonomics

## Goal of This Episode

See what happens when you `match` a reference, and understand the `ref` in older programs.

## Main Text

> Supplements Chapters 3 and 4.

### Matching a Reference

```rust,editable
fn main() {
    let name = Some(String::from("Ming"));

    match &name {
        Some(n) => println!("Hi, {}", n), // n is a &String
        None => println!("No name"),
    }

    println!("{:?}", name); // Still here
}
```

If you think about it carefully, this is strange. The type of `&name` is `&Option<String>`, but the pattern says `Some(n)`, without a `&` in front.

This is a convenience that Rust provides on purpose. When you match a reference, Rust automatically looks inside, and **everything you get from the inside becomes a reference too**. So `n` is a `&String`, and ownership isn't taken. This feature is called **match ergonomics** (making `match` more comfortable to use).

It's the same with `&mut`, where you get `&mut`:

```rust,editable
fn main() {
    let mut name = Some(String::from("Ming"));
    if let Some(n) = &mut name {
        n.push_str(" (student)"); // n is a &mut String
    }
    println!("{:?}", name);
}
```

And the same with `for`. If `list` is a `Vec<(String, i32)>`, then in `for (name, price) in &list`, both `name` and `price` are references.

### `ref` in Older Programs

This feature didn't always exist. You used to have to say for yourself that "this variable only borrows":

```rust,editable
fn main() {
    let name = Some(String::from("Ming"));

    match name {
        Some(ref n) => println!("Hi, {}", n), // Borrow it, don't take it
        None => println!("No name"),
    }

    println!("{:?}", name);
}
```

`ref n` and `&` go in opposite directions:

- `&x` in a pattern: this **already is** a reference; take it apart.
- `ref x` in a pattern: this is a value; **create** a reference to it.

There's also `ref mut`. Nowadays, nearly everyone writes `match &name`, so it's enough to recognize `ref`.

### Borrowing Only a Part

`ref` has one more use: when you want to take some fields and only borrow others in the same pattern.

```rust,editable
struct User {
    name: String,
    email: String,
}

fn main() {
    let user = User { name: String::from("Ming"), email: String::from("a@b.c") };
    let User { name, ref email } = user; // Take name, borrow email
    println!("{} {}", name, email);
}
```

You'll rarely see this.

## Recap

- When you `match` a reference, the variables inside are references too, and ownership isn't taken.
- `match &value` is how it's usually written today.
- `ref x` is the older way of saying "borrow this part".
