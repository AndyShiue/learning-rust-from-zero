# `break` with a Value

## Goal of This Episode

Use `break` to bring out what was worked out in a loop.

## Main Text

> Supplements Chapter 1.

An `if` can have a value, and so can a `loop`. Just put a value after `break`:

```rust,editable
fn main() {
    let mut n = 1;

    let answer = loop {
        if n * n > 200 {
            break n; // Stops the loop, and the value of the whole loop is n
        }
        n += 1;
    };

    println!("The first number whose square is over 200 is {}", answer); // 15
}
```

This way, there's no need to prepare a `let mut answer` outside first. Note the semicolon after the `}` of the `loop`, because the whole thing is a `let`.

### Only `loop` Can Do This

`while` and `for` can't, because they may end normally **without meeting a `break`**, and then there would be no value to give. A `loop` never ends unless there's a `break`, so there's always a value.

### Together with Labels

To leave an outer `loop` with a value straight from an inner loop, write the label before the value:

```rust,editable
fn main() {
    let mut a = 1;
    let pair = 'search: loop {
        for b in 1..=a {
            if a * b == 42 {
                break 'search (a, b);
            }
        }
        a += 1;
    };
    println!("{:?}", pair); // (7, 6)
}
```

### Ordinary Blocks Can Have Labels Too

```rust,editable
fn main() {
    let score = 85;

    let grade = 'pick: {
        if score >= 90 {
            break 'pick "Excellent";
        }
        if score >= 80 {
            break 'pick "Good";
        }
        "Other"
    };

    println!("{}", grade);
}
```

This isn't a loop; it only runs once. `break 'pick value` leaves the block early. It's a lot like `return` in a function, just on a smaller scale. This isn't common, so it's enough to recognize it.

## Recap

- `break value;` ends a `loop` and makes that the value of the whole `loop`.
- `while` and `for` can't do this, because they may end without a `break`.
- `break 'label value` can leave an outer `loop`, or a labeled block.
