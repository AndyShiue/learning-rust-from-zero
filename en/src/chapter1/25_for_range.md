# `for` + Ranges

## Goal of This Episode

Have a variable walk through a range, one step at a time.

## Main Text

With the loops in the last two episodes, we had to look after the counter ourselves: create it, change it every time, and remember to check it. Miss one step, and it goes wrong. If all you want is "count from this to that", use `for`:

```rust,editable
fn main() {
    for i in 0..5 {
        println!("{}", i);
    }
}
```

This prints 0, 1, 2, 3, and 4. Read it as "let `i` be each number in 0 to 5 in turn, and do this once for each".

You don't need a separate `let` for `i`. The `for` creates it, and it's only valid inside the braces.

### `0..5` Doesn't Include 5

`0..5` is called a **range**:

| Written as | Includes the end? | The numbers |
|------|------|-----------|
| `0..5` | No | 0, 1, 2, 3, 4 |
| `0..=5` | Yes | 0, 1, 2, 3, 4, 5 |
| `1..=4` | Yes | 1, 2, 3, 4 |

The extra `=` means "the end counts too". It may look odd that `0..5` leaves out 5, but it contains exactly 5 numbers, and later you'll find that quite convenient.

### Adding Things Up

```rust,editable
fn main() {
    let mut total = 0;
    for i in 1..=100 {
        total += i;
    }
    println!("{}", total); // 5050
}
```

`total` is created **outside** the loop, so what each round adds is kept. If you moved `let mut total = 0;` inside the braces, it would go back to 0 every round.

### `break` Works Here Too

You can leave both `while` and `for` early with `break`:

```rust,editable
fn main() {
    for i in 1..=100 {
        if i * i > 50 {
            println!("The square of {} is greater than 50", i);
            break;
        }
    }
}
```

What `break` leaves is the **loop**. It's written inside the braces of an `if`, but it isn't the `if` that it leaves.

## Recap

- `for i in 0..5` makes `i` go from 0 to 4; `0..=5` includes 5.
- A variable that needs to keep its value between rounds must be created outside the loop.
- `break` works in `loop`, `while`, and `for`, and it leaves the loop, not the `if`.
