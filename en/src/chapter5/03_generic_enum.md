# Generic `enum`s

## Goal of This Episode

Define an `enum` that can carry data of any type.

## Main Text

When you look up the price of a product, you might find one, or there might be none. It's the same when you look up a user's name. This "something or nothing" shape keeps turning up, and only what's inside differs:

```rust,editable
enum Maybe<T> {
    Something(T),
    Nothing,
}

fn price_of(item: &str) -> Maybe<i32> {
    match item {
        "tea" => Maybe::Something(30),
        "coffee" => Maybe::Something(60),
        _ => Maybe::Nothing,
    }
}

fn main() {
    for item in ["tea", "juice"] {
        match price_of(item) {
            Maybe::Something(price) => println!("{}: {} dollars", item, price),
            Maybe::Nothing => println!("{}: not for sale", item),
        }
    }
}
```

`Maybe<i32>` means "maybe there's an `i32`", and `Maybe<String>` means "maybe there's a `String`".

You can have several parameters as well, as in "either this one or that one":

```rust,noplayground
enum Either<L, R> {
    Left(L),
    Right(R),
}
#
# fn main() {}
```

These two `enum`s are so useful that the standard library has almost identical ones. We'll meet them in a few episodes.

## Recap

- `enum Name<T> { ... }` defines a generic `enum`, whose variants can carry data of type `T`.
- It can have several type parameters.
- It suits a choice between alternatives where "the shape is the same but the contents differ".
