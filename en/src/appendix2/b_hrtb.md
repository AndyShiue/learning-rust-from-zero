# HRTB

## Goal of This Episode

Understand the `for<'a>` syntax.

## Main Text

> Supplements the lifetimes in Chapter 5 and the closures in Chapter 6.

You may see a condition like this in documentation:

```rust,ignore
F: for<'a> Fn(&'a str) -> &'a str
```

`for<'a>` reads as "**for any `'a`**". The whole thing means: no matter how long the `&str` you give to `F` lives, it can handle it, and what it returns lives as long as what you gave it.

This is called **HRTB** (higher-ranked trait bound). The name is scary, but you've actually been using it for a long time.

### It's Normally Left Out

Lifetimes can be left out in functions, and in `Fn` too. These two lines are exactly the same:

```rust,ignore
F: Fn(&str) -> &str
F: for<'a> Fn(&'a str) -> &'a str
```

The same goes for `FnMut` and `FnOnce`. So normally, you just write the first form.

### Why Not Use an Ordinary Lifetime?

```rust,compile_fail
struct Report {
    count: usize,
}

fn with_report<'a, F>(inspect: F)
where
    F: Fn(&'a Report),
{
    let report = Report { count: 3 };
    inspect(&report); // Error
}

fn main() {}
```

The problem is **who decides `'a`**. The `<'a>` written after the function name is decided by **whoever calls `with_report`**, and it's certain to be longer than the whole function. But `report` is only created inside the function, and doesn't live that long.

What we need is for `with_report` itself to decide `'a` each time it calls `inspect`. That's what `for<'a>` means:

```rust,editable
struct Report {
    count: usize,
}

fn with_report<F>(inspect: F)
where
    F: for<'a> Fn(&'a Report), // Can also be written as Fn(&Report)
{
    let report = Report { count: 3 };
    inspect(&report);
}

fn main() {
    with_report(|report| println!("{} items in total", report.count));
}
```

Compare the two:

- `fn f<'a, F: Fn(&'a T)>`: `F` only needs to handle **one particular** `'a`, chosen by someone outside.
- `fn f<F: for<'a> Fn(&'a T)>`: `F` must be able to handle **any** `'a`, chosen inside the function.

### The Same Closure with Different Lifetimes

```rust,editable
fn pick_both<'x, 'y, F>(x: &'x [i32], y: &'y [i32], pick: F) -> (&'x i32, &'y i32)
where
    F: Fn(&[i32]) -> &i32,
{
    (pick(x), pick(y))
}

fn first(items: &[i32]) -> &i32 {
    &items[0]
}

fn main() {
    let x = [1, 2, 3];
    let y = [4, 5, 6];
    println!("{:?}", pick_both(&x, &y, first));
}
```

The first time, `pick` handles `'x`, and the second time, it handles `'y`. The lifetimes of the two results follow their own inputs too. If the condition were `F: Fn(&'x [i32]) -> &'x i32`, the second call wouldn't work.

So when you see code that takes a function or a closure, you can ask yourself: "Who decides how long the references given to it live?" If that's decided inside the function, `for<'a>` is needed, whether or not it's been left out.

## Recap

- `for<'a>` means "it must hold for any `'a`".
- `Fn(&T)` is the short form of `for<'a> Fn(&'a T)`.
- A function needs it when it lends something it created itself to a closure that was passed in.
