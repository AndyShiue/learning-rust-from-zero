# Early `return`

## Goal of This Episode

Return from a function before reaching the end.

## Main Text

The return value usually sits on the last line, but sometimes we know right from the start that there's no point going on:

```rust,editable
fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        println!("You can't divide by zero!");
        return 0;
    }

    a / b
}

fn main() {
    println!("{}", divide(10, 3)); // 3
    println!("{}", divide(10, 0)); // Prints the warning first, then 0
}
```

`return 0;` leaves the function immediately and hands back 0, so the `a / b` below it doesn't run.

(Returning 0 for a division by zero isn't great, actually: the caller can't tell "the answer really is 0" from "something went wrong". Chapter 5, Episode 8 has a better way.)

### Turning Away the Bad Cases First

This style is called a **guard clause**, like a guard at the door: anyone who doesn't qualify is turned away first, so the code after it can safely assume everything is fine. It's the same idea as using `continue` to rule things out in Chapter 1, Episode 27.

### Functions with No Return Value

Just write `return;`:

```rust,editable
fn print_age(age: i32) {
    if age < 0 {
        println!("Age can't be negative");
        return;
    }
    println!("You are {} years old", age);
}

fn main() {
    print_age(25);
    print_age(-3);
}
```

### You Don't Need to Write `return` Every Time

Writing `return a + b;` on a function's last line works too, but the custom in Rust is to write just `a + b`. That way, when readers see a `return`, they know "we're leaving early here".

## Recap

- `return value;` leaves the function immediately and returns that value.
- It's good for turning away abnormal cases first, so the code after it stays simple.
- A function with no return value uses `return;`.
- By convention, the return value on the last line is written without `return`.
