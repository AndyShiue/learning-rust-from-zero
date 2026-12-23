# A Brief Tour of Other Collections

## Goal of This Episode

Meet `BTreeMap`, `BTreeSet`, and `VecDeque`.

## Main Text

### `BTreeMap`, with an Order

It's used in almost the same way as `HashMap`. The difference is that its keys are always kept in order **from smallest to largest**:

```rust,editable
use std::collections::BTreeMap;

fn main() {
    let mut events = BTreeMap::new();
    events.insert(1945, "The war ended");
    events.insert(2015, "Rust 1.0 was released");
    events.insert(1969, "People landed on the moon");

    for (year, event) in &events {
        println!("{}: {}", year, event); // In order of year
    }

    println!("{:?}", events.first_key_value()); // The earliest
    for (year, event) in events.range(1960..2000) {
        println!("Between 1960 and 1999: {} {}", year, event);
    }
}
```

`range` can find everything within a range directly, which `HashMap` can't do.

Because it has to keep things in order, its keys need `Ord` rather than `Hash`. Lookup is a little slower than with `HashMap`, but still very fast.

`BTreeSet` is a `BTreeMap` with only keys, or in other words, a `HashSet` with an order.

### `VecDeque`, Fast at Both Ends

A `Vec` is fast at adding and removing things at the end. But if you remove **the first one**, everything after it has to move forward one place, which is slow when there's a lot of data.

When people stand in line, they join at the back and leave from the front. That calls for a `VecDeque`:

```rust,editable
use std::collections::VecDeque;

fn main() {
    let mut line = VecDeque::new();
    line.push_back("Ming");
    line.push_back("Hua");
    line.push_front("someone cutting in line");

    while let Some(person) = line.pop_front() {
        println!("Serving {}", person);
    }
}
```

It has `push_back`, `push_front`, `pop_back`, and `pop_front`, equally fast at both ends, and you can use indexes too.

### Which One Should You Use?

| What you need | Choice |
|---|---|
| A series of data, accessed by position | `Vec` |
| Adding or removing at both ends | `VecDeque` |
| Lookup by key, when order doesn't matter | `HashMap` |
| Lookup by key, in order or by range | `BTreeMap` |
| Just keeping track of what's there | `HashSet`, `BTreeSet` |

If you're not sure, start with `Vec` and `HashMap`. Those two can handle the vast majority of situations.

## Recap

- `BTreeMap` and `BTreeSet` keep things in order, and their keys need `Ord`.
- `VecDeque` is fast at adding and removing at both ends, which suits lines of waiting things.
- By default, consider `Vec` and `HashMap` first.
