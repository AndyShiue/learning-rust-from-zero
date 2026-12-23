# Tuple Patterns

## Goal of This Episode

Check several values at once with `match`.

## Main Text

A tuple can be written as a pattern too:

```rust,editable
fn main() {
    let point = (3, 0);

    match point {
        (0, 0) => println!("The origin"),
        (x, 0) => println!("On the x axis, x = {}", x),
        (0, y) => println!("On the y axis, y = {}", y),
        (x, y) => println!("({}, {})", x, y),
    }
}
```

The rules are exactly the same as before: fixed values are compared, and variables catch what's there.

### Building a Tuple Just to Match on It

This is where tuple patterns are most useful. When you need to look at two things at the same time, wrap them in a tuple first:

```rust,editable
fn main() {
    let is_member = true;
    let has_coupon = false;

    let discount = match (is_member, has_coupon) {
        (true, true) => 30,
        (true, false) => 10,
        (false, true) => 5,
        (false, false) => 0,
    };

    println!("{} dollars off", discount);
}
```

The four combinations are laid out like a table, so you can see at a glance whether any are missing. If one is, the compiler will say so. Nested `if`s wouldn't be nearly as clear.

### Tuple `struct`s

Just add the type's name in front:

```rust,editable
struct Color(u8, u8, u8);

fn main() {
    let c = Color(255, 0, 0);

    match c {
        Color(0, 0, 0) => println!("Black"),
        Color(255, 0, 0) => println!("Pure red"),
        Color(r, g, b) => println!("Red {} green {} blue {}", r, g, b),
    }
}
```

## Recap

- You can match a tuple with a pattern such as `(a, b)`.
- To look at several values at once, wrap them in a tuple on the spot and `match` on it.
- The pattern for a tuple `struct` needs the type's name in front.
