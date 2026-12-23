# Slices as Parameters

## Goal of This Episode

Write functions that can handle data of any length.

## Main Text

If we turn adding things up into a function that takes an array, we run into a problem:

```rust,compile_fail
fn sum(nums: [i32; 3]) -> i32 {
    let mut total = 0;
    for x in nums {
        total += x;
    }
    total
}

fn main() {
    println!("{}", sum([1, 2, 3]));
    println!("{}", sum([1, 2, 3, 4])); // Error: wrong length
}
```

The length is part of an array's type, so this function only accepts arrays with exactly 3 values. We can hardly write another one for every possible length.

A slice's type has no length, which solves exactly this:

```rust,editable
fn sum(nums: &[i32]) -> i32 {
    let mut total = 0;
    for x in nums {
        total += x;
    }
    total
}

fn main() {
    let a = [1, 2, 3];
    let b = [10, 20, 30, 40];

    println!("{}", sum(&a));      // 6
    println!("{}", sum(&b));      // 100
    println!("{}", sum(&b[1..])); // 90, adds only the last three
}
```

Not a word in the function's body has changed; only the parameter's type went from `[i32; 3]` to `&[i32]`. Writing `&a` in the call passes in the whole array as a slice, and you can also pass in just a section.

When you're reading someone else's Rust program and see a parameter with type `&[...]`, you know this much: the function reads a row of data of any length, and it won't take the data away.

## Recap

- With a `&[i32]` parameter, arrays and slices of any length can be passed in.
- Use `&a` to pass the whole array, or `&a[1..]` to pass a section.
- When a function only needs to read a row of data, its parameter is usually a slice.
