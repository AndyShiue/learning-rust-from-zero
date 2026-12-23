# Combining and Slicing

## Goal of This Episode

Join iterators together, pair them up, or take only a part.

## Main Text

All the methods in this episode "take an iterator and give you another iterator", so they can be chained one after another.

### Adding Numbers: `enumerate`

```rust,editable
fn main() {
    let names = vec!["Ming", "Hua"];
    for (i, name) in names.iter().enumerate() {
        println!("{}. {}", i + 1, name);
    }
}
```

It gives you `(index, element)` each time, starting from 0. Use it when you need the index, and there's no need to write `for i in 0..names.len()`.

### Pairing Up: `zip`

```rust,editable
fn main() {
    let names = ["Ming", "Hua", "Mei"];
    let scores = [85, 92];
    for (name, score) in names.iter().zip(scores.iter()) {
        println!("{}: {}", name, score);
    }
}
```

It joins the left and right sides like a zipper. It stops when either side runs out, so Mei doesn't appear.

### Adding to the End: `chain`

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=3).chain(10..=12).collect();
    println!("{:?}", v); // [1, 2, 3, 10, 11, 12]
}
```

### Taking Only a Part: `take`, `skip`, and `step_by`

```rust,editable
fn main() {
    let a: Vec<i32> = (1..=10).take(3).collect();         // The first 3
    let b: Vec<i32> = (1..=10).skip(7).collect();         // Skip 7
    let c: Vec<i32> = (1..=10).step_by(3).collect();      // One out of every 3
    let d: Vec<i32> = (1..=10).skip(2).take(4).collect(); // Used together
    println!("{:?}\n{:?}\n{:?}\n{:?}", a, b, c, d);
}
```

### Flattening: `flatten`

```rust,editable
fn main() {
    let rows = vec![vec![1, 2], vec![], vec![3]];
    let all: Vec<i32> = rows.into_iter().flatten().collect();
    println!("{:?}", all); // [1, 2, 3]

    let maybe = vec![Some(1), None, Some(3)];
    let found: Vec<i32> = maybe.into_iter().flatten().collect();
    println!("{:?}", found); // [1, 3]
}
```

A series of collections is flattened into a series of elements. `Option`s can be flattened too: `Some(x)` counts as having one element and `None` as being empty, so the effect is to remove the `None`s.

## Recap

- `enumerate` adds an index, `zip` pairs things up, and `chain` joins one after the other.
- `take` takes the first few, `skip` skips the first few, and `step_by` takes them at intervals.
- `flatten` flattens one layer of nesting, and can also be used to remove `None`s.
