# `LazyLock`

## Goal of This Episode

Let a `static` hold things that can only be prepared at run time.

## Main Text

The initial value of a `static` must be something that can be worked out at compile time. So this doesn't work:

```rust,compile_fail
use std::collections::HashMap;

static PRICES: HashMap<&str, i32> = HashMap::from([("curry", 120)]); // Error

fn main() {}
```

`LazyLock` waits until **the first use** to prepare the value, and prepares it only once:

```rust,editable
use std::collections::HashMap;
use std::sync::LazyLock;

static PRICES: LazyLock<HashMap<&str, i32>> = LazyLock::new(|| {
    println!("(Preparing the price list)");
    HashMap::from([("curry", 120), ("ramen", 180)])
});

fn main() {
    println!("The program starts");
    println!("{:?}", PRICES.get("ramen"));     // Prepared at this point
    println!("{:?}", PRICES.get("dumplings")); // Used directly
}
```

It has `Deref`, so you can use it directly as a `HashMap`.

The name describes its two characteristics. Lazy means that it doesn't do anything until it's needed. Lock means that when several threads use it for the first time at the same time, only one of them runs the closure, and the others wait for it.

### Where Is It Suitable?

- Things that take a while to create but never change afterwards, such as a very large lookup table.
- Settings read from environment variables.

If the value isn't produced by a closure, but has to be put in partway through the program, you can use `OnceLock`. You can `set` it once, and after that you can only `get` it.

For use within a single thread, `std::cell` has the corresponding `LazyCell` and `OnceCell`.

## Recap

- `LazyLock` runs its closure only on the first use, and only once.
- It's often used in a `static`, to hold things that can't be worked out at compile time.
