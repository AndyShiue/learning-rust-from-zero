# `use` Bounds

## Goal of This Episode

Say precisely what a returned `impl Trait` borrows.

## Main Text

> Supplements `impl Trait` in Chapter 5.

When a function returns an `impl Trait`, the caller can't see the real type, so it's called an **opaque type**. Then how does the compiler know whether it borrows from the parameters?

In edition 2024, the answer is: **it always assumes so**. All the lifetimes and generic parameters are assumed to be possibly used. This is called **capturing**.

That's usually what we want. But sometimes, nothing is borrowed, and it's still treated as if it were:

```rust,compile_fail
fn make_greeting(_name: &str) -> impl Fn() {
    || println!("Hello!") // _name isn't used at all
}

fn main() {
    let name = String::from("Ming");
    let greet = make_greeting(&name);
    drop(name); // Error: greet may still be borrowing name
    greet();
}
```

The compiler only looks at the signature, not at what's written inside the function. That way, changing the contents later doesn't suddenly break other people's programs.

### Making It Clear

Use `use<...>` to list the parameters that are really used:

```rust,editable
fn make_greeting(_name: &str) -> impl Fn() + use<> {
    || println!("Hello!")
}

fn main() {
    let name = String::from("Ming");
    let greet = make_greeting(&name);
    drop(name); // Fine now
    greet();
}
```

The inside of `use<>` is empty, which means "nothing is captured". This is a promise. If the function actually does borrow something, the compiler refuses.

If something really is borrowed, list the lifetime:

```rust,editable
fn counter<'a>(text: &'a str, _note: &str) -> impl Fn() -> usize + use<'a> {
    move || text.chars().count()
}

fn main() {
    let text = String::from("hello");
    let count = {
        let note = String::from("just for now");
        counter(&text, &note) // Only borrows text, and has nothing to do with note
    };
    println!("{}", count());
}
```

This `use` has nothing to do with the `use std::...` that brings in names; it just uses the same keyword.

An `impl Trait` can only have one `use<...>`. Also, if the conditions before it already mention a lifetime, as in `impl Iterator<Item = &'a str>`, then `'a` must be listed, because it's clearly being used.

### Generic Parameters Must Be Listed

There's a restriction for now: type parameters and `const` parameters must **all** be written, and only lifetimes are up to you. Lifetimes come first:

```rust,editable
fn repeat<T: Clone, const N: usize>(value: T) -> impl Iterator<Item = T> + use<T, N> {
    std::iter::repeat_n(value, N)
}

fn main() {
    for word in repeat::<_, 3>("Rust") {
        println!("{}", word);
    }
}
```

### `impl Trait` in a `trait`

A method of a `trait` can return an `impl Trait` too, and each implementation can return a different type:

```rust,editable
trait Words {
    fn words(&self) -> impl Iterator<Item = &str>;
}

struct Sentence(String);

impl Words for Sentence {
    fn words(&self) -> impl Iterator<Item = &str> {
        self.0.split_whitespace()
    }
}

fn main() {
    let sentence = Sentence(String::from("read the docs"));
    for word in sentence.words() {
        println!("{}", word);
    }
}
```

The abbreviation for this feature is **RPITIT** (return-position `impl Trait` in `trait`), which you may see in documentation. It's like an associated type without a name.

- If you use `use<...>` here, `Self` and the generic parameters of the `trait` itself must be listed too.
- Callers can only use the features written in the signature.
- Methods like this can't be called through `dyn`. The same goes for an `async fn` in a `trait`, because it's just returning an `impl Future`. If you add `where Self: Sized` to the method to let it opt out (Chapter 11, Episode 2), the other methods of the `trait` can still be used through `dyn`.

## Recap

- In edition 2024, a returned `impl Trait` captures all the lifetimes and generic parameters by default.
- `use<...>` lists the ones really used, and `use<>` means that nothing is borrowed.
- A method of a `trait` can return an `impl Trait` too, but it can't be called through `dyn`.

That's the end of Appendix II. You've really read the whole tutorial! 🎉
