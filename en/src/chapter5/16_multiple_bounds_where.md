# Multiple `trait` Bounds and `where`

## Goal of This Episode

Require several abilities at once, and make long bounds easier to read.

## Main Text

Joining them with `+` means that all of them are required:

```rust,editable
use std::fmt::Display;

fn repeat<T: Clone + Display>(x: &T) -> String {
    let copy = x.clone();
    format!("{} {}", x, copy)
}

fn main() {
    println!("{}", repeat(&"knock"));
}
```

### `where`

With more parameters, the angle brackets fill up, and it takes a while to find where the function's parameters are:

```rust,ignore
fn describe<K: Display + Clone, V: Display + PartialEq>(key: K, a: V, b: V) -> String {
```

You can move the bounds to the end:

```rust,editable
use std::fmt::Display;

fn describe<K, V>(key: K, a: V, b: V) -> String
where
    K: Display,
    V: Display + PartialEq,
{
    if a == b {
        format!("{} hasn't changed; it's still {}", key, a)
    } else {
        format!("{} went from {} to {}", key, a, b)
    }
}

fn main() {
    println!("{}", describe("Temperature", 25, 30));
    println!("{}", describe("Name", "Ming", "Ming"));
}
```

It means exactly the same thing. You just see the shape of the function first and the conditions afterwards.

There's one more thing `where` can do that angle brackets can't: the left side of the colon doesn't have to be a type parameter. It can be a more complicated type, such as `where (T, U): Clone`.

You can use `where` with `impl`, `struct`, `enum`, and `trait`.

## Recap

- `T: A + B` requires both abilities at once.
- `where` puts the bounds after the signature, which is easier to read.
- The left side of a `where` bound can be a more complicated type.
