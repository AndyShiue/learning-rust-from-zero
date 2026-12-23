# Lifetime Basics

## Goal of This Episode

Understand what `'a` is saying when a function returns a reference.

## Main Text

Chapter 4 said that a reference can't outlive the value it points to. Most of the time the compiler can check this by itself, but it can't work out this function:

```rust,compile_fail
fn longer(a: &str, b: &str) -> &str { // Error: unclear where the returned reference comes from
    if a.len() > b.len() { a } else { b }
}
#
# fn main() {}
```

There's nothing wrong with the body. The trouble is in the place **where it's called**:

```rust,ignore
let first = String::from("a long piece of text");
let result;
{
    let second = String::from("short");
    result = longer(&first, &second);
} // second disappears here
println!("{}", result); // Is this safe?
```

If `result` points to `first`, all is well. If it points to `second`, there's nothing there anymore. When the compiler checks the calling code, it only looks at the function's **signature**, not its body. And the signature doesn't say which parameter the returned reference is related to.

### Say It Clearly with `'a`

```rust,editable
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let first = String::from("a long piece of text");
    let second = String::from("short");
    println!("{}", longer(&first, &second));
}
```

`'a` is called a **lifetime parameter**, and it reads as "lifetime a". Like `T`, it's declared in angle brackets. But while `T` stands for a type, `'a` stands for "a stretch of time".

This signature can be read as: "The returned reference may come from `a`, or it may come from `b`, so **it can only be used while both of them are still valid**."

With that statement, the compiler can now decide:

```rust,compile_fail
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let first = String::from("a long piece of text");
    let result;
    {
        let second = String::from("short");
        result = longer(&first, &second);
    }
    println!("{}", result); // Error: second is already gone
}
```

### Only Mark What's Related

```rust,editable
fn pick_first<'a>(a: &'a str, _b: &str) -> &'a str {
    a
}

fn main() {
    let first = String::from("the first");
    let result;
    {
        let second = String::from("the second");
        result = pick_first(&first, &second);
    }
    println!("{}", result); // Fine, it has nothing to do with second
}
```

The return value only comes from `a`, so only `a` is marked. It doesn't matter that `_b` is long gone.

### Annotations Don't Change Anything

This is the easiest thing to get wrong: writing `'a` **doesn't make the data live any longer**. It only describes a relationship that already exists, so that the compiler can check it. Likewise, printing an expiry date on food doesn't make the food keep for longer.

If the data really doesn't live long enough, what needs changing is the program. You could move the data further out, or just return a `String`.

### `'static`

There's a special lifetime called `'static`, which means "can remain valid until the program ends". A string written in your code is like that. Its full type is `&'static str`, because the string is stored in the program file itself and never disappears.

### Notation Cheat Sheet

- `&'a str`, `&'a T`: the lifetime goes right after the `&`.
- `&'a mut T`: it goes between `&` and `mut`.
- `<'a, T>`: when declared together with type parameters, lifetimes come first.

## Recap

- When checking a call, the compiler only looks at the signature, so the signature must say where the returned reference comes from.
- `'a` describes how references are related. Putting it on several parameters means that the result can only be used while all of them are valid.
- Annotations don't extend the life of any data.
- `'static` means that something can remain valid until the program ends.
