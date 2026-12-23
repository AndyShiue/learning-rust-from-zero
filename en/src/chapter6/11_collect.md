# Collecting

## Goal of This Episode

Put an iterator's results into a collection.

## Main Text

An iterator gives you one item at a time, but sometimes you need to keep them all. `collect` gathers all the remaining elements into a collection:

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=5).collect();
    println!("{:?}", v); // [1, 2, 3, 4, 5]
}
```

`collect` can produce many kinds of collection, so **you must tell it which one you want**. There are two ways:

```rust,editable
fn main() {
    let a: Vec<i32> = (1..4).collect();
    let b = (1..4).collect::<Vec<_>>();
    println!("{:?} {:?}", a, b);
}
```

`Vec<_>` is what we learned in Chapter 5, Episode 5: I want a `Vec`, and you can see for yourself what's in it. This is where it appears most often.

### Collecting into a String

```rust,editable
fn main() {
    let word: String = vec!['R', 'u', 's', 't'].into_iter().collect();
    println!("{}", word);

    let sentence: String = vec!["It's ", "a nice ", "day"].into_iter().collect();
    println!("{}", sentence);
}
```

When the elements are `char` or `&str`, you can collect them into a `String`.

### Collecting into a `Result`

This is a use that many people don't know about, but it's extremely handy: turning a series of "results that may have failed" into "all succeeded, or the first error":

```rust,editable
fn main() {
    let good: Result<Vec<i32>, _> = ["1", "2", "3"].iter().map(|s| s.parse::<i32>()).collect();
    println!("{:?}", good); // Ok([1, 2, 3])

    let bad: Result<Vec<i32>, _> =
        ["1", "two", "3"].iter().map(|s| s.parse::<i32>()).collect();
    println!("{:?}", bad.is_err()); // true
}
```

(`map` turns each element into something else. Episode 14 explains it in detail.)

What was a series of `Result`s becomes a single `Result`, which is very convenient to follow with a `?`.

### Only the Last One

`last()` goes all the way to the end and gives you the last element. Its type is `Option`, because there may not be a single one.

## Recap

- `collect()` gathers an iterator into a collection, and you must say what the target type is.
- `collect::<Vec<_>>()` is a common way to write it.
- You can collect into a `Vec` or a `String`, and you can also collect a series of `Result`s into one `Result`.
