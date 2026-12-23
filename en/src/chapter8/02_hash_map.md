# `HashMap<K, V>`

## Goal of This Episode

Look data up by name instead of by position.

## Main Text

A `Vec` finds things by index: "What's number 3?" But often, what we want to ask is, "What score did Ming get?" With a `Vec`, we'd have to search from beginning to end. With a `HashMap`, we can look it up directly:

```rust,editable
use std::collections::HashMap;

fn main() {
    let mut scores = HashMap::new();
    scores.insert("Ming", 85);
    scores.insert("Hua", 92);

    println!("{:?}", scores.get("Ming")); // Some(85)
    println!("{:?}", scores.get("Mei")); // None

    scores.insert("Ming", 90); // The same key, so it replaces the old value
    scores.remove("Hua");
    println!("{:?}, {} in total", scores, scores.len());
}
```

What it stores is pairs of data. What you look up with is the **key**, and what you find is the **value**. Its type is written `HashMap<K, V>`, and here it's `HashMap<&str, i32>`.

- `insert(key, value)`: put a pair in. There's only ever one entry for the same key.
- `get(&key)`: look it up. It returns `Option<&V>`, because there may be none.
- `remove(&key)`: take it out. It returns `Option<V>`, which is the value just removed.
- `contains_key(&key)`: whether this key is present.
- `keys()` and `values()`: go through only the keys, or only the values.

The list says `get(&key)`, so why does the example write `get("Ming")` without a `&`? Because `"Ming"` is a `&str`, which is already a reference. Even if the key type is `String`, you can still look it up with a `&str`, with no need to make a `String` just for that. If the key is an `i32`, you have to write `get(&5)`.

You can also collect `(key, value)` pairs from an iterator:

```rust,editable
use std::collections::HashMap;

fn main() {
    let scores: HashMap<&str, i32> = [("Ming", 85), ("Hua", 92)].into_iter().collect();

    for (name, score) in &scores {
        println!("{}: {}", name, score);
    }
}
```

Run it a few times, and you'll find that **the order isn't fixed**. A `HashMap` doesn't guarantee any order. If you need one, see `BTreeMap` in Episode 4.

### Change It If It's There, Add It If It's Not: `entry`

Suppose we're counting how many times each word appears. The first time we see a word, we put in a 1; after that, we add 1. `entry` handles both cases at once:

```rust,editable
use std::collections::HashMap;

fn main() {
    let text = "apple banana apple orange apple";
    let mut counts = HashMap::new();

    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    println!("{:?}", counts);
}
```

(`split_whitespace` splits a string at whitespace.)

`counts.entry(word).or_insert(0)` means: "Find the place for `word`. If it isn't there, put in a 0 first. Then lend me the value inside, so that I can change it." It returns a `&mut i32`, so we add 1 using `*`. You'll see this line a lot when reading Rust programs.

When the value is a `Vec`, you can use this for grouping: `groups.entry(key).or_default().push(x);`. If there's nothing there, `or_default` puts in the default value, which is an empty `Vec`.

### Why Is Lookup So Fast?

Imagine a library with numbered shelves. When a book arrives, you calculate a number from its title and put it straight on that shelf. When you look for it, you do the same calculation again and walk right over, without starting from the first shelf.

This "calculating a number" is called **hashing**. Different titles may give the same number, so when you get to the shelf, you still have to check whether it's really the right book. That's why the type of the key needs two abilities:

- `Hash`: a number can be calculated from it.
- `Eq`: it can be compared to see whether it's the same one.

You can simply `derive` them for your own types:

```rust,editable
use std::collections::HashMap;

#[derive(Debug, PartialEq, Eq, Hash)]
struct Position {
    x: i32,
    y: i32,
}

fn main() {
    let mut map = HashMap::new();
    map.insert(Position { x: 1, y: 2 }, "treasure chest");
    println!("{:?}", map.get(&Position { x: 1, y: 2 }));
}
```

`f64` doesn't have `Eq`, so it can't be a key.

### Ownership

`insert` takes ownership of the key and the value, just like `push` on a `Vec`. `get` only lends you the value to look at.

## Recap

- `HashMap<K, V>` looks up values by key, and it's fast no matter how much data there is.
- `get` returns `Option<&V>`, and `insert` overwrites an existing key.
- `*map.entry(key).or_insert(0) += 1` is the idiomatic way to count.
- Keys need `Hash` and `Eq`, and the iteration order isn't fixed.
