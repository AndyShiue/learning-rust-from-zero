# `Cow<'a, B>`

## Goal of This Episode

Copy only when needed, and borrow when it isn't.

## Main Text

Let's write a function that replaces the spaces in a string with underscores. What if there aren't any spaces in the first place?

- Return a `String`: we'd make a copy even when there are no spaces, which is wasted effort.
- Return a `&str`: when there are spaces, we need a new string, and there's nothing to borrow.

The two cases need different types, and an `enum` is just the thing for "either this one or that one". The standard library has one ready for us, called `Cow`:

```rust,editable
use std::borrow::Cow;

fn no_spaces(text: &str) -> Cow<'_, str> {
    if text.contains(' ') {
        Cow::Owned(text.replace(' ', "_"))
    } else {
        Cow::Borrowed(text)
    }
}

fn main() {
    for text in ["hello world", "hello"] {
        let result = no_spaces(text);
        match &result {
            Cow::Owned(_) => print!("Newly made: "),
            Cow::Borrowed(_) => print!("Borrowed: "),
        }
        println!("{}, length {}", result, result.len());
    }
}
```

(`contains` checks whether a certain character is present, and `replace` produces a new string with the replacements made.)

`Cow` is short for clone on write (copy only when a change is needed), and it's defined roughly like this:

```rust,ignore
enum Cow<'a, B> {
    Borrowed(&'a B),
    Owned(/* the owned version of B */),
}
```

The owned version for `Cow<'a, str>` is `String`, and for `Cow<'a, [T]>` it's `Vec<T>`. This pairing is decided by a `trait` called `ToOwned`, which uses an associated type to record "what type the owned version is".

### It Works Just Like a `&str`

`Cow` has `Deref`, so whichever one is inside, you can call the methods of `&str` directly, and pass it to functions that need a `&str`. Most of the time, there's no need to know whether it's borrowed or owned.

When you do need to, there are two common methods:

```rust,editable
use std::borrow::Cow;

fn main() {
    let mut text: Cow<'_, str> = Cow::Borrowed("Hello");

    text.to_mut().push('!'); // We need to change it, so it's copied now
    println!("{}", text);

    let owned: String = text.into_owned(); // I want to own it
    println!("{}", owned);
}
```

- `to_mut()`: I want to change it. If it's borrowed, make a copy first, so that it's our own.
- `into_owned()`: I want to own it. If it's already owned, it's simply handed over.

### Tying the Chapter Together

`Cow<'a, B>` can serve as a review of this whole chapter. It's a generic `enum` with a lifetime parameter; it uses a `trait` and an associated type to decide the owned type; and `Deref` makes it feel natural to use. If you can understand its definition, you have what it takes to read most of the types in the standard library.

## Recap

- A `Cow` is either "borrowed" or "owned".
- It suits functions that "usually don't need to change anything, but occasionally have to produce new data".
- It has `Deref`, so it can be used directly as borrowed data.
- `to_mut()` copies only when a change is needed, and `into_owned()` gets you the owned version.

Congratulations on finishing Chapter 5! 🎉 There was an awful lot in this chapter, and if your head is spinning, that's perfectly normal. The most important thing you've gained is an ability: when you see a signature like `fn f<'a, T: Display>(x: &'a T) -> Cow<'a, str>`, it no longer looks like gibberish, and you can take it apart and read it piece by piece. The next chapter is a little lighter: we'll learn to pass "a piece of a program" around as a value.
