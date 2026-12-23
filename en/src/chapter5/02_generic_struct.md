# Generic `struct`s

## Goal of This Episode

Define a `struct` that can hold any type.

## Main Text

Type parameters can go on a `struct` too:

```rust,editable
#[derive(Debug)]
struct Pair<T> {
    first: T,
    second: T,
}

fn main() {
    let scores = Pair { first: 90, second: 85 };
    let names = Pair { first: "Ming", second: "Hua" };
    println!("{:?}", scores);
    println!("{:?}", names);
    println!("{}", names.first);
}
```

The type of `scores` is `Pair<i32>`, and the type of `names` is `Pair<&str>`. These are two **different types**, and one can't stand in for the other.

`Pair` on its own isn't a complete type. It's more like a template with a blank still to be filled in; `Pair<i32>` is a type.

The angle brackets in `Vec<i32>` are no longer a mystery either: `Vec<T>` is a generic `struct` written by the standard library, and `T` is what goes inside.

When you need several types, separate them with commas as before:

```rust,editable
#[derive(Debug)]
struct Labeled<L, V> {
    label: L,
    value: V,
}

fn main() {
    let item = Labeled { label: "temperature", value: 36.5 };
    println!("{:?}", item); // Its type is Labeled<&str, f64>
}
```

## Recap

- `struct Name<T> { ... }` defines a generic `struct`, whose fields can use `T`.
- `Pair<i32>` and `Pair<&str>` are different types.
- `Vec<T>` is a generic `struct` from the standard library.
