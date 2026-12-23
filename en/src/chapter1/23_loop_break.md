# `loop` + `break`

## Goal of This Episode

Repeat a piece of code, and stop at the right moment.

## Main Text

A countdown prints 5, 4, 3, 2, 1. Five `println!` lines would do, but what if it had to start from 1000?

### `loop`: Repeat Forever

```rust,no_run
fn main() {
    loop {
        println!("I can't stop aaaaah");
    }
}
```

When it reaches the end of the braces, it goes back to the top and does it all again, forever. If you run this on your own computer, you'll have to press Ctrl+C to force it to stop.

Code that runs repeatedly is called a **loop**.

### `break`: Jump Out

```rust,editable
fn main() {
    let mut count = 5;

    loop {
        if count == 0 {
            break;
        }
        println!("{}", count);
        count -= 1;
    }

    println!("Liftoff!");
}
```

Let's follow it with a table, where each row is one trip through the loop:

| Trip | `count` on entry | `count == 0`? | What happens |
|---|---|---|---|
| 1 | 5 | No | prints 5, becomes 4 |
| 2 | 4 | No | prints 4, becomes 3 |
| 3 | 3 | No | prints 3, becomes 2 |
| 4 | 2 | No | prints 2, becomes 1 |
| 5 | 1 | No | prints 1, becomes 0 |
| 6 | 0 | Yes | `break`, leaves the loop |

After leaving, the program continues after the loop's braces and prints "Liftoff!".

When you can't make sense of a loop, write down the variables for each trip like this. It usually becomes clear quite quickly.

Think about it: what if we forgot to write `count -= 1;`? `count` would always be 5 and would never equal 0, so the loop would never stop.

## Recap

- `loop { ... }` keeps repeating the code inside the braces.
- `break` leaves the loop immediately and continues after it.
- Following how the variables change on each trip is a good way to understand a loop.
