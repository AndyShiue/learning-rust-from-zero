# Lifetimes on Types

## Goal of This Episode

Put references inside a `struct`.

## Main Text

A `struct`'s fields can be borrowed too, but then you must annotate them:

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
    page: i32,
}

fn main() {
    let book = String::from("Once upon a time, there was a robot.");
    let e = Excerpt { text: &book[0..16], page: 1 };
    println!("Page {}: {}", e.page, e.text); // Once upon a time
}
```

`Excerpt<'a>` means: "This contains something borrowed from someone else, and that something is valid during `'a`." So **an excerpt can't outlive the book**.

When you read a program and see `<'a>` after a type's name, you know that it's carrying something borrowed and that you can't just keep it for later.

The same goes for `enum`. As long as even one variant carries a reference, you have to mark it:

```rust,noplayground
enum Token<'a> {
    Word(&'a str),
    Number(i32),
}
#
# fn main() {}
```

`Number` contains no reference, but the type of `Token::Number(42)` is still `Token<'a>`. The lifetime is part of the whole type, not of one particular variant.

### Writing an `impl` for It

It works exactly as it does for type parameters: declare first, then use:

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

impl<'a> Excerpt<'a> {
    fn new(text: &'a str) -> Self {
        Self { text }
    }

    fn len(&self) -> usize {
        self.text.len()
    }

    fn text(&self) -> &'a str {
        self.text
    }
}

fn main() {
    let book = String::from("robot");
    let t;
    {
        let e = Excerpt::new(&book);
        println!("{}", e.len());
        t = e.text();
    } // e is gone, but book is still here
    println!("{}", t);
}
```

The `text` method deliberately says `&'a str`, to show that this string is borrowed from **the book** and not from `e`. That's why `t` can still be used after `e` is gone. With just `-> &str`, the elision rules would tie it to `self`, and this example wouldn't compile.

### `'_`: It's There, but Has No Name

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

fn print(e: &Excerpt<'_>) {
    println!("\"{}\"", e.text);
}

fn main() {
    print(&Excerpt { text: "The beginning" });
}
```

`'_` says, "There's a lifetime here; please infer it." It's a lot like `_` for types. Writing `&Excerpt` would compile too, but writing out `'_` reminds the reader that this type is carrying something borrowed.

The elision rules from the previous episode count the lifetimes inside types as well:

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

fn text_of(e: Excerpt<'_>) -> &str {
    e.text
}

fn main() {
    let book = String::from("Once upon a time");
    println!("{}", text_of(Excerpt { text: &book }));
}
```

`'_` is the only lifetime among the parameters, so the returned `&str` has that lifetime. By the end of the function, `e` is gone, yet the returned string can still be used, because it's borrowed from the book and not from `e`.

### Start with Owned Types

Putting a reference in a `struct` means that every place using it has to think about lifetimes. If you're not sure, using `String` and `Vec` for the fields is simpler. Consider references when you really need to avoid copying.

## Recap

- When a `struct` or `enum` contains references, declare a lifetime: `struct Name<'a> { field: &'a Type }`.
- Such a value can't outlive the data it borrows.
- `impl<'a> Name<'a>`: declare first, then use.
- `'_` says that there's a lifetime, but leaves it to the compiler to infer.
