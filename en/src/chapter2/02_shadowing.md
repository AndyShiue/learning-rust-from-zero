# Shadowing

## Goal of This Episode

Reuse a name with `let`, and tell this apart from `mut`.

## Main Text

```rust,editable
fn main() {
    let x = 5;
    let x = x + 1;
    println!("{}", x); // 6
}
```

`x` has no `mut`, so how can it become 6? Because the second line writes `let` again, it creates a **brand-new variable** that just happens to be called `x` too. From that line on, the name `x` refers to the new one, and the old one is hidden behind it. This is called **shadowing**.

### The Type Can Change

Since it's a new variable, it can of course have a different type:

```rust,editable
fn main() {
    let input = "42";
    let input = input.parse::<i32>().expect("Not a number");
    println!("{}", input + 1); // 43
}
```

The first `input` is a string, and the second is an integer. This is the most common use of shadowing: when the same piece of data takes on a new form, you don't have to come up with names like `input_text` and `input_number`.

`mut` can't do this, because `mut` only lets you change the value, not the type.

### Leave the Scope, and the Old One Is Back

```rust,editable
fn main() {
    let x = 1;
    {
        let x = 2;
        println!("Inside: {}", x); // 2
    }
    println!("Outside: {}", x); // 1
}
```

The inner `x` disappears when we leave the braces. The outer `x` was never changed at all; it was only hidden for a while.

If you change the inner `let x = 2;` to `x = 2;` (and the outer one to `let mut x`), the result is different: that really does change the outer `x`, and both lines print 2.

**Whether there's a `let` is the difference between "create a new one" and "change the old one".**

## Recap

- Using `let` with the same name again creates a new variable that hides the old one.
- The new variable can have a different type.
- If you shadow a variable inside braces, the old one comes back after you leave them.
- `let x = ...` creates a new variable, and `x = ...` changes the old one.
