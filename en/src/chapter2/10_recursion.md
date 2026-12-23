# Recursion

## Goal of This Episode

Understand functions that call themselves.

## Main Text

A function can call another function, and it can also call itself. This is called **recursion**:

```rust,editable
fn countdown(n: i32) {
    if n == 0 {
        println!("Liftoff!");
        return;
    }
    println!("{}", n);
    countdown(n - 1);
}

fn main() {
    countdown(3);
}
```

This prints 3, 2, 1, Liftoff!. After `countdown(3)` prints 3, it hands the rest of the work to `countdown(2)`, which hands it to `countdown(1)`, and finally `countdown(0)` just ends.

### The Two Parts of Recursion

1. **When to stop**: when `n == 0`, it ends without calling itself again. This is called the **base case**.
2. **Making the problem smaller**: it passes `n - 1` when it calls itself, moving one step closer to the stopping point each time. This is called the **recursive case**.

Without either one, the function would call itself over and over. Every call takes up a little memory (where the computer keeps data for the time being), and once the memory runs out, the program crashes.

### Recursion with a Return Value

5 factorial is `5 × 4 × 3 × 2 × 1`. Look at it another way, and it's `5 × (4 factorial)`:

```rust,editable
fn factorial(n: u32) -> u32 {
    if n <= 1 {
        1
    } else {
        n * factorial(n - 1)
    }
}

fn main() {
    println!("{}", factorial(5)); // 120
}
```

`factorial(5)` has to wait for `factorial(4)` before it can multiply, and `factorial(4)` has to wait for `factorial(3)`... It unfolds all the way down, then folds back up layer by layer, like a set of nesting dolls being opened and closed again:

```ignore
factorial(4)
= 4 * factorial(3)
= 4 * (3 * factorial(2))
= 4 * (3 * (2 * factorial(1)))
= 4 * (3 * (2 * 1))
= 24
```

### A Trick for Reading Recursion

You don't really need to unfold every layer in your head. First make sure it stops. Then **assume** the inner call gives the right answer, and check whether this layer is right: if `factorial(n - 1)` is correct, then multiplying it by `n` does give the factorial of `n`.

### Recursion or a Loop?

For plain repetition, a loop is more direct. Recursion suits things that "contain smaller versions of themselves", such as folders inside folders. We'll meet data like that later on.

## Recap

- Recursion is a function calling itself.
- There must be a **base case** that stops it, and every call must move closer to it.
- When reading recursion, first assume the inner call is correct, then look at this layer.
