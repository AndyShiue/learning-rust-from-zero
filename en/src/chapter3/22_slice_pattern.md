# Slice Patterns

## Goal of This Episode

Match arrays and slices by their length and contents.

## Main Text

The length of a slice isn't known at compile time. It might be empty, or have one, two, or many elements. `match` can handle these cases separately:

```rust,editable
fn describe(nums: &[i32]) {
    match nums {
        [] => println!("Empty"),
        [only] => println!("Just one: {}", only),
        [first, second] => println!("Two: {} and {}", first, second),
        [first, .., last] => println!("Many, from {} to {}", first, last),
    }
}

fn main() {
    describe(&[]);
    describe(&[7]);
    describe(&[1, 2]);
    describe(&[10, 20, 30, 40]);
}
```

Writing a number of names inside the brackets requires exactly that length. With `..`, it becomes "at least": `[first, .., last]` means there are at least two, with any number in between.

### Arrays

An array's length is fixed to begin with, so there's no need to worry about it, and you can match on the contents directly:

```rust,editable
fn main() {
    let rgb = [255, 0, 0];

    match rgb {
        [0, 0, 0] => println!("Black"),
        [255, 0, 0] => println!("Pure red"),
        [r, _, _] => println!("The red component is {}", r),
    }
}
```

### How This Differs from `nums[0]`

If you take the first element with `nums[0]`, an empty slice causes a panic. With patterns, `[first, ..]` doesn't match an empty slice, and you're also forced to handle the `[]` case. Just as with `enum`s, **you can only take it after confirming it's there**.

## Recap

- `[a, b]` matches exactly two elements, and `[first, ..]` matches at least one.
- `[]` is an empty slice.
- If you take elements out with patterns, an index can never be out of range.
