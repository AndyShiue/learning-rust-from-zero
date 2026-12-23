# Function Return Values

## Goal of This Episode

Have a function hand back the result it worked out.

## Main Text

The function in the last episode printed its result directly, so the outside had no way to get it. If we want to go on calculating with the total, the function has to **return** it:

```rust,editable
fn total(price: i32, count: i32) -> i32 {
    price * count
}

fn main() {
    let apples = total(30, 5);
    let books = total(120, 2);
    println!("{} dollars in total", apples + books); // 390
}
```

There are two new things here:

1. `-> i32` says that this function hands back an `i32`. This is called the **return type**.
2. The last line, `price * count`, has **no semicolon**. It's the value being handed back.

This is the same rule as in Chapter 1, Episode 19: the last thing inside the braces, if it has no semicolon, is the value of those braces.

When you read `total(30, 5)`, you can think of the whole thing as `150`. Anywhere a number can go, this call can go too.

### What If There's an Extra Semicolon?

```rust,compile_fail
fn total(price: i32, count: i32) -> i32 {
    price * count; // Error: an extra semicolon
}
#
# fn main() {}
```

A semicolon means "calculate it, then throw it away". The function is left with nothing at the end, even though you promised to hand back an `i32`. This is one of the most common beginner mistakes. When the compiler says the types don't match, first check whether there's an extra semicolon on the last line.

### Functions without `->`

They actually do have a return value: the `()` from Episode 4. Leaving out `->` is the same as writing `-> ()`, which means "I have nothing meaningful to give you".

### Returning Two or More Values

A function can only return one value, but that value can be a tuple:

```rust,editable
fn sort_two(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let result = sort_two(7, 3);
    println!("The smaller is {}, the larger is {}", result.0, result.1);
}
```

The function ends with an `if` expression, whose value is the return value.

### Signature and Body

The line `fn total(price: i32, count: i32) -> i32` is called the function's **signature**. It says what the function is called, what it needs, and what it gives. The part inside the braces is called the **body**, and it says how the function does it.

When you read someone else's program, reading just the signatures is often enough.

## Recap

- `-> Type` says what a function returns.
- The last line of a function, **without a semicolon**, is the return value; with an extra semicolon, the function returns `()` instead.
- A function without `->` returns `()`.
- To return several values, wrap them in a tuple.
- The **signature** says what a function needs and gives; the **body** is how it does it.
