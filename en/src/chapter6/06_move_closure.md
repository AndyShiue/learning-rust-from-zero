# `move` Closures

## Goal of This Episode

Have a closure own the variables it captures.

## Main Text

A closure borrows as far as possible: it won't use `&mut` if `&` will do, and it won't take something if borrowing will do. That's usually a good thing, but if the closure needs to live longer than those variables, there's a problem:

```rust,compile_fail
fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    |x| x + n // Error: n disappears when the function ends
}
#
# fn main() {}
```

`n` is a parameter of `make_adder` and is gone once the function ends, but the closure is still borrowing it.

Adding `move` tells the closure to **take all the variables it uses**:

```rust,editable
fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

fn main() {
    let add5 = make_adder(5);
    let add100 = make_adder(100);
    println!("{} {}", add5(1), add100(1)); // 6 101
}
```

In terms of the `struct` from Episode 3, `move` changes the field from `&i32` to `i32`.

`make_adder` returns a closure whose type can't be written out, so we use `impl Fn(i32) -> i32`. This is the "name that can't be written at all" mentioned in Chapter 5, Episode 17.

### `move` Doesn't Decide the Kind

Many people think that a `move` closure is an `FnOnce`, but the two are unrelated:

- `move` decides **how the variables get in**: taken or borrowed.
- The kind depends on **how the body uses them**: reading, changing, or handing them over.

`make_adder` uses `move`, but its body only reads `n`, so it's still an `Fn` and can be called many times.

### If What It Takes Is a Reference

```rust,editable
fn main() {
    let s = String::from("Hello");
    let r = &s;
    let show = move || println!("{}", r); // It takes r, not s
    show();
    println!("{}", s); // s is still here
}
```

`move` only takes the variable itself. If the variable is a reference, only the reference is taken, and the data it points to still belongs to someone else.

So `move` can't fix everything. If a closure carries a reference, then even with `move`, it still can't outlive that data:

```rust,compile_fail
fn make_checker(answer: &str) -> impl Fn(&str) -> bool {
    move |text| text == answer
}

fn main() {
    let check;
    {
        let answer = String::from("Rust");
        check = make_checker(&answer); // Error: answer doesn't live long enough
    }
    println!("{}", check("Rust"));
}
```

To make the closure truly independent, you have to give it **an owned value**. For example, make a `String` with `answer.to_string()` first, and then let the closure take that.

### Closures Are Values Too

Closures can be moved. If everything a closure captured is `Copy`, the closure is `Copy`, and if everything has `Clone`, the closure can be `clone`d. These are the same rules as for tuples.

`move` turns up a lot in multithreaded and async programs, because the closures there often have to live longer than the functions that created them.

## Recap

- `move |parameters| body` makes the closure take the variables it uses rather than borrow them.
- A closure that leaves the function that created it usually needs `move`.
- `move` doesn't affect whether a closure is `Fn`, `FnMut`, or `FnOnce`.
- If the variable itself is a reference, only the reference is taken, and the closure still can't outlive the original data.
