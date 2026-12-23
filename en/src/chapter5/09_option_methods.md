# Common `Option` Methods

## Goal of This Episode

Avoid writing a `match` every time.

## Main Text

```rust,editable
fn main() {
    let price: Option<i32> = Some(30);
    let missing: Option<i32> = None;

    println!("{}", price.unwrap_or(0));   // 30
    println!("{}", missing.unwrap_or(0)); // 0

    println!("{}", price.is_some());   // true
    println!("{}", missing.is_none()); // true

    if let Some(p) = price {
        println!("The price is {}", p);
    }
}
```

- `unwrap_or(default)`: takes the value out if there is one, and uses the default if there isn't.
- `is_some()` and `is_none()`: when you only want to know whether there's a value.
- `if let Some(x) = ...`: when you only care about the case where there is one.

### `unwrap` and `expect`: Panic If There's Nothing

```rust,should_panic
fn main() {
    let price: Option<i32> = None;
    let p = price.expect("There should be a price"); // Panics
    println!("{}", p);
}
```

`expect("message")` means "I'm sure there is one, so just give it to me". If you're wrong, the program panics and shows the message. `unwrap()` does the same thing, except that you can't attach a message.

When you see either of these while reading a program, it tells you that the author believed this couldn't be `None`. When you're writing one, it's best to handle `None` unless you really are sure. And if you do use one, `expect` is better than `unwrap`, because you can see the reason when something goes wrong.

### `Vec` Gives You `Option`s Too

Asking for an element that doesn't exist with `nums[10]` panics. `get`, on the other hand, leaves it to you to decide what to do when "there might be nothing":

```rust,editable
fn main() {
    let mut nums = vec![10, 20, 30];

    println!("{:?}", nums.get(1));  // Some(20)
    println!("{:?}", nums.get(10)); // None

    // pop takes away the last one, and gives None when it's empty
    while let Some(n) = nums.pop() {
        println!("Took out {}", n);
    }
    println!("{:?}", nums.pop()); // None
}
```

`while let Some(x) = ...` is a very common shape: keep taking until there's nothing left.

### `flatten`: Two Layers into One

When there's an `Option` inside an `Option`, `flatten` presses them flat:

```rust,editable
fn main() {
    let nested: Option<Option<i32>> = Some(Some(5));
    println!("{:?}", nested.flatten()); // Some(5)
}
```

If either layer is `None`, the result is `None`.

## Recap

- `unwrap_or(default)` provides a fallback; `is_some()` and `is_none()` check whether there's a value.
- `expect("message")` and `unwrap()` panic when they meet `None`.
- `get(i)` and `pop()` on a `Vec` both return an `Option`.
- `flatten()` turns an `Option<Option<T>>` into an `Option<T>`.
