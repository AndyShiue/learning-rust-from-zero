# `continue`

## Goal of This Episode

Skip this round of a loop and go straight to the next.

## Main Text

`break` means giving up on the whole loop. If you only want to skip **this one round**, use `continue`:

```rust,editable
fn main() {
    for i in 1..=10 {
        if i % 2 == 0 {
            continue;
        }
        println!("{}", i);
    }
}
```

When `i` is even, `continue` skips the rest of the braces and moves on to the next `i`. So only the odd numbers are printed: 1, 3, 5, 7, and 9.

### Ruling Things Out First

You could of course wrap the `println!` in `if i % 2 != 0 { ... }` and get the same result. The advantage of `continue` shows when there are more conditions: rule out what you don't want one at a time, and the rest of the code can go ahead without being indented further and further.

```rust,editable
fn main() {
    for i in 1..=30 {
        if i % 2 == 0 {
            continue; // No even numbers
        }
        if i % 3 == 0 {
            continue; // No multiples of 3
        }
        println!("{}", i);
    }
}
```

### It Works with Labels Too

`continue` can also use the labels from the last episode. `continue 'outer;` skips this round of the **outer** loop and goes straight to its next round.

```rust,editable
fn main() {
    'outer: for i in 1..=3 {
        for j in 1..=3 {
            if j == 2 {
                continue 'outer;
            }
            println!("i={}, j={}", i, j);
        }
    }
}
```

## Recap

- `continue` skips the rest of this round and goes on to the next.
- `break` ends the whole loop, while `continue` ends only this round.
- With a label, you can choose which level's round to skip.

Congratulations on finishing Chapter 1! 🎉 Remembering values, calculating, deciding, repeating: you now know all the most basic actions of a program. In the next chapter, we'll learn how to split a program into pieces and how to process a whole row of data at once.
