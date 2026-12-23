# `else if`

## Goal of This Episode

Handle three or more cases.

## Main Text

When two choices aren't enough, you can put `else if` in between. For example, let's turn a score into a letter grade:

```rust,editable
fn main() {
    let score = 85;

    if score >= 90 {
        println!("A");
    } else if score >= 80 {
        println!("B");
    } else if score >= 70 {
        println!("C");
    } else {
        println!("F");
    }
}
```

Rust checks them one by one, **from top to bottom**:

1. `85 >= 90`? No, so look at the next one.
2. `85 >= 80`? Yes, so print `B`.
3. Everything after that is skipped. It doesn't even check `85 >= 70`.

That's why the second condition doesn't need to say "at least 80 and less than 90". If we got that far, `score >= 90` has already turned out to be false.

### The Order Changes the Result

If `score >= 70` came first, a score of 85 would pass at the very first check and print `C`. When you read code like this, remember to count "none of the conditions above were true" as part of each condition.

You can have as many `else if`s as you like. The final `else` can be left out, in which case nothing happens when none of the conditions are true.

## Recap

- `else if` adds more branches.
- Conditions are checked from top to bottom; the **first** one that's true runs, and the rest are skipped.
- The order of the conditions affects the result.
