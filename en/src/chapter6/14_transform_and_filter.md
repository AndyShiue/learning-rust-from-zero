# Transforming and Filtering

## Goal of This Episode

Process each element with `map` and `filter`.

## Main Text

These are the two most commonly used methods:

- `map`: **turns** each element into something else; the number of elements stays the same.
- `filter`: **keeps** only those that meet a condition; the elements themselves stay the same.

```rust,editable
struct Student {
    name: String,
    score: i32,
}

fn main() {
    let students = vec![
        Student { name: String::from("Ming"), score: 85 },
        Student { name: String::from("Hua"), score: 52 },
        Student { name: String::from("Mei"), score: 91 },
    ];

    let passed: Vec<String> = students
        .iter()
        .filter(|s| s.score >= 60)
        .map(|s| format!("{} ({} points)", s.name, s.score))
        .collect();

    println!("{:?}", passed);
}
```

Read it from top to bottom: start with the students, keep those who passed, turn them into strings, and collect them. Each line does just one thing, and the whole is practically the same sentence as the original request.

### Those Annoying `&&`s

```rust,editable
fn main() {
    let nums = vec![1, -2, 3];
    let positive: Vec<&i32> = nums.iter().filter(|n| **n > 0).collect();
    println!("{:?}", positive);
}
```

Why are two `*`s needed? `iter()` gives a `&i32`, and `filter` only lends it to the closure to look at, so the closure gets a `&&i32`. (When you call a method or access a field, Rust takes care of this automatically, so it wasn't needed for `s.score` earlier.)

If the elements are `Copy`, turning them into values with `copied()` first makes things much cleaner:

```rust,editable
fn main() {
    let nums = vec![1, -2, 3];
    let positive: Vec<i32> = nums.iter().copied().filter(|n| *n > 0).collect();
    println!("{:?}", positive);
}
```

`copied()` copies a `&T` into a `T`. For types that aren't `Copy`, use `cloned()`, which calls `clone` on each element.

### Filtering While Transforming: `filter_map`

The closure returns an `Option`: a `Some` is kept, and a `None` is thrown away:

```rust,editable
fn main() {
    let texts = ["10", "abc", "20"];
    let nums: Vec<i32> = texts.iter().filter_map(|t| t.parse().ok()).collect();
    println!("{:?}", nums); // [10, 20]
}
```

### One into Many: `flat_map`

It's the same as `map` followed by `flatten`:

```rust,editable
fn main() {
    let words = ["Hi", "Rust"];
    let chars: Vec<char> = words.iter().flat_map(|w| w.chars()).collect();
    println!("{:?}", chars); // ['H', 'i', 'R', 'u', 's', 't']
}
```

It's the same idea as `and_then` on `Option`: processing adds a layer, so press it flat along the way.

### Backwards: `rev`

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=5).rev().collect();
    println!("{:?}", v); // [5, 4, 3, 2, 1]
}
```

Only iterators that can take things from the end can be reversed. This ability is called `DoubleEndedIterator`. Ranges, `Vec`s, and slices all have it. Those made with `from_fn` don't, because nobody knows where the end is.

## Recap

- `map` transforms each element, and `filter` keeps those that meet a condition.
- `copied()` and `cloned()` turn `&T` into `T`, which gets rid of some `&&`s.
- `filter_map` filters and transforms at the same time, and `flat_map` transforms and then flattens.
- `rev` goes backwards.
