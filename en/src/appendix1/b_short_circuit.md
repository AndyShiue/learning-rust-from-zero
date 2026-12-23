# Short-circuiting of `&&` and `||`

## Goal of This Episode

Know that the right side of `&&` and `||` doesn't always run.

## Main Text

> Supplements Chapter 1.

`false && anything` is always `false`, so when the left side is `false`, there's no need to look at the right side at all. And Rust really doesn't look:

```rust,editable
fn check(name: &str, result: bool) -> bool {
    println!("Checking the {}", name);
    result
}

fn main() {
    if check("age", false) && check("identity", true) {
        println!("Passed");
    }

    if check("membership", true) || check("coupon", true) {
        println!("Discount applied");
    }
}
```

Neither "identity" nor "coupon" was checked. This is called **short-circuiting**:

- `&&`: if the left side is `false`, the right side doesn't run.
- `||`: if the left side is `true`, the right side doesn't run.

### Using It to Protect the Right Side

Short-circuiting doesn't just save time; it can also make the right side **safe**:

```rust,editable
fn main() {
    let total = 10;
    let people = 0;

    if people != 0 && total / people > 3 {
        println!("More than 3 each");
    } else {
        println!("There's nobody here, or not enough to share");
    }
}
```

Dividing by 0 panics. But when `people` is 0, the left side is `false`, so the division on the right doesn't run. That's why **the order matters** in conditions like this, and the part that does the checking must come first. By the same token, don't put something that must be done on the right side of `&&` or `||`, because it might not run.

## Recap

- The right side doesn't run when the left side of `&&` is `false`, or the left side of `||` is `true`.
- Putting a check on the left can protect the calculation on the right.
