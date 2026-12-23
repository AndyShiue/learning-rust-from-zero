# `while`

## Goal of This Episode

Write "keep going as long as the condition is true" loops with `while`.

## Main Text

The countdown in the last episode began with "if `count` is 0, then `break`". Loops that check first and then decide whether to continue are very common, so there's a dedicated way to write them:

```rust,editable
fn main() {
    let mut count = 5;

    while count > 0 {
        println!("{}", count);
        count -= 1;
    }

    println!("Liftoff!");
}
```

Read `while count > 0` as "**while** `count` is greater than 0, keep doing this". The condition is checked every time before entering the braces, and the loop ends once it's no longer true. The effect is the same as in the last episode, without writing the `if` and `break` ourselves.

Notice that the condition is the other way around: the `loop` version says **when to stop**, while `while` says **when to keep going**.

### Which One Should You Use?

- If you can decide whether to continue at the **start** of each round, use `while`.
- If you only find out **partway through** whether to stop, use `loop` with `break`.

Take "keep asking the user for input until they enter 0". You have to read the input before you can decide, so `loop` feels more natural:

```rust,no_run
fn main() {
    let mut total = 0;

    loop {
        println!("Enter a number, or 0 to finish:");
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("Failed to read input");
        let num = input.trim().parse::<i32>().expect("Not a number");

        if num == 0 {
            break;
        }
        total += num;
    }

    println!("The total is {}", total);
}
```

## Recap

- `while condition { ... }` keeps going as long as the condition is true, and leaves once it isn't.
- The condition is checked before every round.
- Use `while` if you can decide at the start of a round; use `loop` + `break` if you can only decide partway through.
