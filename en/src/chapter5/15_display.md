# The `Display` `trait`

## Goal of This Episode

Make your own types printable with `{}`.

## Main Text

`{}` and `{:?}` each correspond to a `trait`:

| Syntax | `trait` | Who it's for | How to get it |
|---|---|---|---|
| `{:?}` | `Debug` | People writing the program | Can be `derive`d |
| `{}` | `Display` | People using the program | You write it yourself |

`Debug` only has to list the fields as they are, so the compiler can do it for you. But only you know "what users should see". Should a coordinate be `(3, 7)` or "3 degrees east"? The compiler can't guess.

```rust,editable
use std::fmt;

struct Point {
    x: i32,
    y: i32,
}

impl fmt::Display for Point {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

fn main() {
    let p = Point { x: 3, y: 7 };
    println!("I'm at {}", p); // I'm at (3, 7)
}
```

The signature of the `fmt` method is fixed. It looks a little long, so let's take it apart:

- `f: &mut fmt::Formatter`: a place for output; just write your string into it.
- `write!(f, ...)`: used the same way as `println!`, except that it writes into `f` and doesn't start a new line.
- `fmt::Result`: writing may fail, so it returns a `Result`. This is an alias created by the standard library, so you don't have to write the two type parameters. `write!` happens to return exactly this, which is why there's no semicolon after it.

### `to_string` Comes with It

```rust,editable
fn main() {
    let s: String = 42.to_string();
    println!("{} has {} bytes", s, s.len());
}
```

Every type with `Display` automatically has `.to_string()`, which turns it into a `String`. The `Point` above has it too, even though we never wrote it.

That's because the standard library contains something like this:

```rust,ignore
impl<T: Display> ToString for T {
    // Produce the string using Display
}
```

"For **every** type `T` that has `Display`, implement `ToString`." An `impl` that covers a whole group of types in one go is called a **blanket implementation**: like a big blanket, it covers every type that meets the condition.

## Recap

- `Display` corresponds to `{}`. It's for users, and you implement it yourself.
- To implement it, write a `fmt` method and write the contents with `write!`.
- With `Display`, you automatically get `.to_string()`.
- `impl<T: Condition> SomeTrait for T` is called a blanket implementation.
