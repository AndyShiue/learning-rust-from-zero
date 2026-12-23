# Default Parameters

## Goal of This Episode

Understand the equals sign in `trait Add<Rhs = Self>`.

## Main Text

The "default parameters" here are default values for **generic parameters**. (Rust's function parameters have no default values.)

```rust,editable
#[derive(Debug)]
struct Response<T = String> {
    status: u16,
    body: T,
}

fn main() {
    let a: Response = Response { status: 200, body: String::from("Hello") };
    let b: Response<i32> = Response { status: 200, body: 42 };
    println!("{:?} {:?}", a, b);
}
```

`T = String` means that `String` is used if you don't write anything. When the same type is used most of the time, this lets everyone write a little less.

### On a `trait`

This is the most common one in the standard library:

```rust,ignore
trait PartialEq<Rhs = Self> {
    fn eq(&self, other: &Rhs) -> bool;
}
```

`Rhs` is the right-hand side, that is, the type to the right of `==`. We normally compare with something of the same type, so the default is `Self`, and we only need to write `impl PartialEq for Point`.

When you really do want to compare with another type, you can still specify it:

```rust,editable
struct Money(i32);

impl PartialEq<i32> for Money {
    fn eq(&self, other: &i32) -> bool {
        self.0 == *other
    }
}

fn main() {
    println!("{}", Money(100) == 100); // true
}
```

### Rules

- Those with defaults must come last: `struct Pair<A, B = A>`.
- `const` generics can have defaults too: `struct Buffer<const N: usize = 1024>`.
- You can use them on `struct`, `enum`, `trait`, and type aliases, but **not** on functions.

One thing is easy to misunderstand: the default is used when you **write the type**, as in `let a: Response`. If you don't annotate the type, Rust still infers it from the value first.

## Recap

- You can give a generic parameter a default with `=`, used when nothing is written.
- `Rhs = Self` means that operations are with the same type by default.
- A function's generic parameters can't have defaults.
