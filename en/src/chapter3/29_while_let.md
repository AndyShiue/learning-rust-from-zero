# `while let`

## Goal of This Episode

Keep repeating as long as a pattern still matches.

## Main Text

`if let` does something once if the pattern matches, and `while let` **keeps doing it as long as the pattern matches**:

```rust,editable
enum Step {
    Next(i32),
    Done,
}

fn half(n: i32) -> Step {
    if n % 2 == 0 {
        Step::Next(n / 2)
    } else {
        Step::Done
    }
}

fn main() {
    let mut n = 40;

    while let Step::Next(smaller) = half(n) {
        println!("Half of {} is {}", n, smaller);
        n = smaller;
    }

    println!("{} can't be halved again", n);
}
```

Before every round, `half(n)` on the right is worked out again and checked against the pattern. 40, 20, and 10 can all be halved. At 5, we get `Done`, which doesn't match, and the loop ends.

"Keep taking the next one until there aren't any more" is a very common job: read the next line of a file, take the next item from a list, receive the next message. The shape they all share is `while let`.

## Recap

- `while let pattern = value { ... }` runs if the value matches, then checks again; it ends when the value doesn't match.
- The right side is worked out again every round.
- It suits jobs of the form "keep taking until there are no more".
