# `Ordering` and Sorting

## Goal of This Episode

Sort data by all kinds of criteria.

## Main Text

### The Result of a Comparison: `Ordering`

Comparing two values has three possible results. The standard library represents them with an `enum`:

```rust,editable
use std::cmp::Ordering;

fn main() {
    match 3.cmp(&5) {
        Ordering::Less => println!("Less"),
        Ordering::Equal => println!("Equal"),
        Ordering::Greater => println!("Greater"),
    }
}
```

`cmp` is a method of `Ord`. As we saw in Chapter 5, Episode 22, any two values of a type with `Ord` can be put in order. If you handle the result of `cmp` with `match`, you won't forget the "equal" case.

### Sorting

```rust,editable
#[derive(Debug, Clone)]
struct Student {
    name: String,
    score: i32,
}

fn main() {
    let mut nums = vec![3, 1, 2];
    nums.sort(); // From smallest to largest
    println!("{:?}", nums);

    let mut students = vec![
        Student { name: String::from("Ming"), score: 85 },
        Student { name: String::from("Hua"), score: 92 },
        Student { name: String::from("Mei"), score: 85 },
    ];

    students.sort_by_key(|s| s.score); // By score
    println!("{:?}", students);

    students.sort_by(|a, b| b.score.cmp(&a.score)); // Decide for yourself how to compare
    println!("{:?}", students);
}
```

- `sort()`: works if the elements themselves have `Ord`.
- `sort_by_key(closure)`: the closure says "which thing to look at".
- `sort_by(closure)`: the closure gets two elements and returns an `Ordering`. Compare `a` and `b` the other way around, and the order goes from largest to smallest.

All three keep "equal" elements in their original order, so Ming always comes before Mei.

### Sorting in Reverse: `Reverse`

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut nums = vec![3, 1, 2];
    nums.sort_by_key(|n| Reverse(*n));
    println!("{:?}", nums); // [3, 2, 1]
}
```

`Reverse` is a newtype whose `cmp` deliberately swaps the two sides:

```rust,ignore
struct Reverse<T>(T);

impl<T: Ord> Ord for Reverse<T> {
    fn cmp(&self, other: &Self) -> Ordering {
        other.0.cmp(&self.0) // Swapped
    }
}
```

`sort_by_key` knows nothing about this and sorts from smallest to largest as usual, and the result comes out reversed. It's a nice example of changing behavior with a type.

### Compare This First, Then That If They're Equal

If you use a tuple as the key, the first item is compared first, and the second only if the first ones are equal:

```rust,editable
use std::cmp::Reverse;

fn main() {
    let mut v = vec![("Ming", 85), ("Hua", 92), ("An", 85)];
    v.sort_by_key(|(name, score)| (Reverse(*score), *name)); // Highest score first; ties go by name
    println!("{:?}", v);
}
```

### Floating-point Numbers

`f64` has no `Ord`, because NaN can't be compared. You can use `total_cmp` instead, which insists on giving NaN a position as well:

```rust,editable
fn main() {
    let mut v: Vec<f64> = vec![2.5, 1.0, 3.7];
    v.sort_by(|a, b| a.total_cmp(b));
    println!("{:?}", v);
}
```

Another method, `partial_cmp`, returns an `Option<Ordering>`, which is `None` when it meets a NaN.

### Choosing One of Two

`std::cmp::max(a, b)` and `min(a, b)` pick the larger or the smaller one. You can also write `a.max(b)`. `f64` has its own `max` and `min` methods too. Iterators also have `max_by_key` and `min_by_key`, used in the same way as `sort_by_key`, and `max_by` and `min_by`, used in the same way as `sort_by`. So the maximum of a series of `f64`s can be written as `v.iter().max_by(|a, b| a.total_cmp(b))`.

## Recap

- `cmp` returns an `Ordering`: `Less`, `Equal`, or `Greater`.
- `sort`, `sort_by_key`, and `sort_by` go from simple to flexible.
- `Reverse` reverses the order, and a tuple can serve as several criteria.
- Sort floating-point numbers with `total_cmp`.
