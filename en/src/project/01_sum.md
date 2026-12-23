# Step 1: Adding Up the Amounts

The smallest version: keep entering amounts, and it always tells you the total.

```rust,noplayground,no_run
use std::io;

fn main() {
    let mut total = 0;

    loop {
        println!("Enter an amount, or q to quit:");
        let mut line = String::new();
        io::stdin().read_line(&mut line).expect("Failed to read input");
        let line = line.trim();

        if line == "q" {
            break;
        }
        let amount: i64 = line.parse().expect("Please enter a number");
        total += amount;
        println!("Total so far: {}", total);
    }
}
```

This program works, and it's very short. If this is all that's required, stopping here is the best design.

But it has some limitations:

- It only remembers the total, and **doesn't remember what each entry** was.
- One typo, and the whole program ends with a panic.
- Reading, calculating, and printing are all mixed together.

None of these is a problem yet. They'll become problems once we want to "list this month's expenses".

## The Thinking behind This Step

- First make something that works, and then let the requirements tell you what needs to change.
- Use integers for amounts, not floating-point numbers. With floating-point numbers, `0.1 + 0.2` isn't exactly equal to `0.3`, which causes a lot of trouble when counting money.
