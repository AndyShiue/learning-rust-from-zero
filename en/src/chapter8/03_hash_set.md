# `HashSet<T>`

## Goal of This Episode

Keep track of "which ones there are", regardless of repeats or order.

## Main Text

Sometimes you only want to know "whether it's there". Who has signed up? Have we seen this web address before? Use a `HashSet`:

```rust,editable
use std::collections::HashSet;

fn main() {
    let mut joined = HashSet::new();
    println!("{}", joined.insert("Ming")); // true, the first time
    println!("{}", joined.insert("Hua")); // true
    println!("{}", joined.insert("Ming")); // false, already there

    println!("{}", joined.contains("Hua")); // true
    println!("{}", joined.len()); // 2
}
```

Only one copy of a repeated item is kept, and `insert` tells you whether it was newly added.

It's really a **`HashMap` with only keys**, so it has the same characteristics: lookup is fast, the order isn't fixed, and the elements need `Hash` and `Eq`.

### Removing Duplicates

Collect into a `HashSet`, and the duplicates naturally disappear:

```rust,editable
use std::collections::HashSet;

fn main() {
    let nums = vec![1, 2, 2, 3, 1];
    let unique: HashSet<i32> = nums.into_iter().collect();
    println!("{} different numbers", unique.len()); // 3
}
```

### Comparing Two Groups

```rust,editable
use std::collections::HashSet;

fn main() {
    let math: HashSet<&str> = ["Ming", "Hua", "Mei"].into_iter().collect();
    let art: HashSet<&str> = ["Hua", "Mei", "An"].into_iter().collect();

    println!("In both: {:?}", math.intersection(&art));
    println!("In either: {:?}", math.union(&art));
    println!("Only in math: {:?}", math.difference(&art));
    println!("In exactly one: {:?}", math.symmetric_difference(&art));
}
```

In order, these are called the intersection, the union, the difference, and the symmetric difference. They return iterators, so when you need a new set, you can add `.copied().collect()`.

You can also write them with symbols: `&math & &art`, `&math | &art`, `&math - &art`, and `&math ^ &art`, which give you a new `HashSet` directly.

In addition, `is_subset` checks whether everything is also contained in the other set, `is_superset` is the other way around, and `is_disjoint` checks whether there's no overlap at all.

## Recap

- `HashSet<T>` stores elements without duplicates; lookup is fast, and the order isn't fixed.
- `insert` returns whether the element is new, and `contains` checks whether it's there.
- You can take intersections, unions, and differences, which is great for comparing two groups.
