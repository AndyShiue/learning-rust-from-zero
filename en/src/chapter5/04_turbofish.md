# The Turbofish Syntax

## Goal of This Episode

Specify type parameters yourself, and understand `parse::<i32>()`.

## Main Text

Type parameters can usually be inferred, but sometimes there aren't enough clues. For example, the job of `parse` is to turn a string into another type. From `"42".parse()` alone, nobody can tell whether you want an `i32`, a `u8`, or an `f64`.

In that case, you can just say so:

```rust,editable
fn main() {
    let a = "42".parse::<i32>().expect("Not an integer");
    let b = "42".parse::<f64>().expect("Not a number");
    println!("{:?} {:?}", a, b); // 42 42.0
}
```

`parse` is a generic method, and `::<i32>` fills in its type parameter with `i32`. This syntax is called the **turbofish**, because `::<>` looks like a fish charging ahead at full speed.

The `::<i32>` that you copied as it was in Chapter 1, Episode 21 meant exactly this.

### The Clue Can Come from Elsewhere

```rust,editable
fn main() {
    let a: i32 = "42".parse().expect("Not an integer");
    println!("{}", a);
}
```

Since `a` is an `i32`, `parse` obviously has to produce an `i32`. Both ways are common.

### Why the Extra `::`?

You write `fn choose<T>` when defining, but `choose::<i32>` when using it. That's because in an expression, `a < b` means less than. Adding `::` makes it clear that this is a type parameter and not a comparison.

Where a type is expected, there's no such confusion, so `Vec<i32>` doesn't need it. If you need to specify the type within an expression, it's written the same way: `Vec::<i32>::new()`.

## Recap

- `function::<Type>()` specifies a type parameter by hand, and is called the turbofish.
- You only need it when there aren't enough clues; you can also annotate the variable's type instead.
