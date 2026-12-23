# Operator Overloading

## Goal of This Episode

Let your own types use `+`, `==`, and `[]` too.

## Main Text

`a + b` is really a call to a method of a `trait`. Add that `trait` to your own type, and you can use `+`:

```rust,editable
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;

    fn add(self, other: Point) -> Point {
        Point { x: self.x + other.x, y: self.y + other.y }
    }
}

fn main() {
    let a = Point { x: 1, y: 2 };
    let b = Point { x: 10, y: 20 };
    println!("{:?}", a + b);
}
```

The definition uses two things we've learned:

```rust,ignore
trait Add<Rhs = Self> {
    type Output;
    fn add(self, rhs: Rhs) -> Self::Output;
}
```

- `Rhs = Self`: the type on the right, which is the same as the left by default.
- `Output`: the result of the addition, which isn't necessarily the same as the left.

Note that `add` takes `self`, so it **takes ownership**. That's why, after `String + &str`, the `String` on the left can't be used anymore. `Point` has `Copy`, so it isn't affected.

### The Right Side Can Be Another Type

```rust,editable
use std::ops::Mul;

#[derive(Debug, Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

impl Mul<i32> for Point {
    type Output = Point;

    fn mul(self, k: i32) -> Point {
        Point { x: self.x * k, y: self.y * k }
    }
}

fn main() {
    println!("{:?}", Point { x: 1, y: 2 } * 3);
}
```

This only handles `Point * i32`. For `3 * point`, you'd have to write a separate `impl Mul<Point> for i32`.

### Common Operators and Their `trait`s

| Operators | `trait` |
|---|---|
| `+`, `-`, `*`, `/`, `%` | `Add`, `Sub`, `Mul`, `Div`, `Rem` |
| `-a`, `!a` | `Neg`, `Not` |
| `+=`, `-=`, and so on | `AddAssign`, `SubAssign`, and so on |
| `&`, `\|`, `^`, `<<`, `>>` | `BitAnd`, `BitOr`, `BitXor`, `Shl`, `Shr` |
| `==`, `<` | `PartialEq`, `PartialOrd` |
| `a[i]` | `Index`, `IndexMut` |
| `*a` | `Deref`, `DerefMut` |

The `&a | &b` for `HashSet` is `BitOr` implemented for `&HashSet`.

`+=` is separate: having `+` doesn't mean you have `+=`. It takes `&mut self` and changes the left side directly, without producing a new value.

### `[]` Works Too

```rust,editable
use std::ops::Index;

struct Week {
    temps: [i32; 7],
}

impl Index<&str> for Week {
    type Output = i32;

    fn index(&self, day: &str) -> &i32 {
        match day {
            "Mon" => &self.temps[0],
            "Sun" => &self.temps[6],
            _ => panic!("only two days are shown here"),
        }
    }
}

fn main() {
    let week = Week { temps: [28, 30, 31, 29, 27, 33, 32] };
    println!("{}", week["Sun"]);
}
```

`index` returns a reference, but `week["Sun"]` automatically adds a `*`, so it feels just like an `i32`. `scores["Ming"]` on a `HashMap` is like this too, and it panics if the key isn't found.

### Don't Do Strange Things

Making `+` write a file, or making `==` compare only half of the value, is allowed by the syntax, but it deceives whoever reads it. Only overload an operator when the meaning is obvious.

## Recap

- Every operator corresponds to a `trait` in `std::ops` or `std::cmp`; implement it and you can use the operator.
- In `Add`, `Rhs` is the type on the right, and `Output` is the type of the result.
- `+` takes ownership of both sides, while `+=` changes the left side.
