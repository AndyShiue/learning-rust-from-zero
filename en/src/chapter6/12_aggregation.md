# Aggregation

## Goal of This Episode

Turn a whole series of data into one value.

## Main Text

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];

    let total: i32 = scores.iter().sum();
    println!("Total {}", total);
    println!("Count {}", scores.iter().count());
    println!("Highest {:?}", scores.iter().max()); // Some(92)
    println!("Lowest {:?}", scores.iter().min()); // Some(78)

    let factorial: i32 = (1..=5).product();
    println!("5! = {}", factorial); // 120
}
```

- `sum` and `product` need you to annotate the type of the result.
- `max` and `min` return an `Option`, because there's no maximum when it's empty. They require the elements to have `Ord`, so they can't be used directly on `f64`.

There are also three that check a condition:

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];
    println!("{}", scores.iter().any(|s| *s > 90));     // true: does any one of them qualify?
    println!("{}", scores.iter().all(|s| *s > 80));     // false: do all of them qualify?
    println!("{:?}", scores.iter().find(|s| **s < 80)); // Some(78): the first one that qualifies
}
```

They stop as soon as they know the answer, without going through everything.

(`iter()` gives references, so we use `*s` to get the number. `find` only lends that to the closure to look at, which adds another layer of reference, so we need two `*`s.)

### `fold`: Decide for Yourself How to Accumulate

The methods above have something in common: they hold on to a "result so far" and update it with each element they meet. `fold` leaves that part to you:

```rust,editable
fn main() {
    let sum = (1..=4).fold(0, |acc, x| acc + x);
    println!("{}", sum); // 10

    let text = ["tea", "coffee", "juice"]
        .iter()
        .fold(String::from("Menu: "), |acc, item| acc + item + " ");
    println!("{}", text);
}
```

It's `fold(initial value, |result so far, element| new result)`. The first example goes 0 → 1 → 3 → 6 → 10.

`acc` is short for accumulator, and it's the name everyone uses. (In the second example, a `String` can be joined with a `&str` using `+`.)

`reduce` is very similar, but uses the first element as the initial value. There may not be a first element, so it returns an `Option`:

```rust,editable
fn main() {
    let drinks = vec!["tea", "bubble tea", "coffee"];
    let longest = drinks.into_iter().reduce(|a, b| if b.len() > a.len() { b } else { a });
    println!("{:?}", longest); // Some("bubble tea")
}
```

`a` is the longest so far, and `b` is the next one. Each time, the longer of the two is kept, so what remains at the end is the longest of all.

If there's a ready-made method, use it. `sum()` is clear at a glance, while `fold` takes a moment to work out.

## Recap

- `sum`, `product`, `count`, `max`, and `min` are common aggregations.
- `any`, `all`, and `find` check a condition, and stop once they know the answer.
- `fold(initial value, |accumulated, element| ...)` can do any aggregation; `reduce` uses the first element as the initial value.
- Methods that may have no answer return an `Option`.
