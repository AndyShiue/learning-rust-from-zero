# Nested Loops

## Goal of This Episode

Put a loop inside another loop and print a multiplication table.

## Main Text

```rust,editable
fn main() {
    for i in 1..=9 {
        for j in 1..=9 {
            print!("{}x{}={}\t", i, j, i * j);
        }
        println!();
    }
}
```

There's a new `print!` here. The difference from `println!` is that it **doesn't start a new line** after printing. And `println!()`, with nothing in the parentheses, does nothing but start a new line.

### The Order Things Happen

Every time the outer loop runs **once**, the inner loop runs **all the way through**. It's like a clock: each time the hour hand moves one step, the minute hand goes all the way around:

```ignore
i = 1: j goes from 1 to 9, printing a row, then a new line
i = 2: j goes from 1 to 9, printing a row, then a new line
...
i = 9: j goes from 1 to 9, printing a row, then a new line
```

So 81 calculations are printed in total.

### `break` Leaves Only One Level

```rust,editable
fn main() {
    for i in 1..=3 {
        for j in 1..=3 {
            if j == 2 {
                break;
            }
            println!("i={}, j={}", i, j);
        }
    }
}
```

`break` leaves only the **innermost** loop. So each time `j` reaches 2, the inner loop stops, but `i` still goes through 1, 2, and 3, and three lines are printed in total.

### Naming a Loop

To leave the outer loop in one go, you can put a **label** on it:

```rust,editable
fn main() {
    'outer: for i in 1..=3 {
        for j in 1..=3 {
            if j == 2 {
                break 'outer;
            }
            println!("i={}, j={}", i, j);
        }
    }
    println!("Done");
}
```

A label starts with a single quote and is followed by a colon. `break 'outer;` leaves the loop labeled `'outer`, so this time only `i=1, j=1` is printed, followed by "Done".

## Recap

- Each time the outer loop runs once, the inner loop runs all the way through.
- `print!` doesn't start a new line, and `println!()` only starts a new line.
- `break` leaves only the innermost loop; with `'label:` and `break 'label`, you can choose which level to leave.
