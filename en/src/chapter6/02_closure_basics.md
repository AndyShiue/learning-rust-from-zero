# Closures in Action

## Goal of This Episode

Write small functions that can use variables from outside.

## Main Text

```rust,editable
fn main() {
    let bonus = 10;
    let add_bonus = |score| score + bonus;

    println!("{}", add_bonus(75)); // 85
    println!("{}", add_bonus(60)); // 70
}
```

`|score| score + bonus` is a **closure**:

- The parameters go between the two vertical bars, which take the place of a function's parentheses.
- The body follows, and whatever it works out is the return value.

The biggest difference from a function is that it can directly use the `bonus` next to it. A closure carries along the outside variables it uses, which is called **capturing**.

### Ways to Write One

The types can usually be inferred, but you can write them if you like. Use braces when the body is longer:

```rust,editable
fn main() {
    let add = |a: i32, b: i32| a + b;
    let hello = || println!("No parameters"); // The parameter list is empty
    let grade = |score: i32| -> char {
        if score >= 60 {
            'P'
        } else {
            'F'
        }
    };

    hello();
    println!("{} {}", add(1, 2), grade(75));
}
```

If you write a return type, the body must be wrapped in braces.

### Handing It to Someone Else

The most common use of a closure is to write it on the spot and pass it straight to a method. `retain` on a `Vec` asks you whether to keep each element:

```rust,editable
fn main() {
    let limit = 60;
    let mut scores = vec![85, 42, 73, 58, 91];

    scores.retain(|s| *s >= limit);
    println!("{:?}", scores); // [85, 73, 91]
}
```

`retain` takes care of going through the list and deleting; we only provide the criterion. (It gives us references to the elements, so we use `*s` to get the number.)

`map` on `Option` and `Result` processes the value when there is one:

```rust,editable
fn main() {
    let price: Option<i32> = Some(100);
    let text = price.map(|p| format!("{} dollars", p));
    println!("{:?}", text); // Some("100 dollars")
}
```

### Closures Can Change Outside Variables Too

```rust,editable
fn main() {
    let mut removed = 0;
    let mut scores = vec![85, 42, 73];

    scores.retain(|s| {
        if *s >= 60 {
            true
        } else {
            removed += 1;
            false
        }
    });

    println!("Kept {:?}, removed {}", scores, removed);
}
```

### How They Relate to Function Pointers

A closure that captures nothing is no different from an ordinary function, so it can be used as a function pointer: `let f: fn(i32) -> i32 = |x| x + 1;`. One that captures something can't, because a function pointer has nowhere to put those variables.

So where does a closure put them? In the next episode, we'll take one apart and see.

## Recap

- A closure is written `|parameters| body`, or `||` when there are no parameters.
- A closure can capture variables from outside, which is the biggest difference from a function.
- It's commonly written directly inside a method's parentheses, as in `retain(|s| ...)`.
- A closure that captures nothing can be converted into a function pointer.
