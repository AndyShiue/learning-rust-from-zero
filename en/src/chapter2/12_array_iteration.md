# Iterating over Arrays

## Goal of This Episode

Process each value in an array in turn with `for`.

## Main Text

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    let mut total = 0;

    for score in scores {
        println!("{} points", score);
        total += score;
    }

    println!("Total: {}", total); // 335
}
```

In Chapter 1, Episode 25, `for i in 0..5` made `i` walk through a range of numbers. Here, `for score in scores` makes `score` walk through each value in the array. The notation is the same; only what comes after `in` has become an array.

Going from start to finish and taking out one value at a time like this is called **iterating**.

### Finding the Largest

Iterating plus "the best answer so far" can do a lot:

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    let mut best = scores[0];

    for score in scores {
        if score > best {
            best = score;
        }
    }

    println!("Highest score: {}", best); // 95
}
```

We start by assuming the first one is the largest, then compare one by one and replace it whenever we meet something larger. After going through them all, what's left is the largest. Adding up a total has the same shape; only the way we update the answer is different.

### When You Need the Index

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    for i in 0..4 {
        println!("No. {}: {} points", i + 1, scores[i]);
    }
}
```

`0..4` is exactly the indexes of four values, which is why it's convenient that a range leaves out its end.

If you don't need the index, iterating over the array directly is better: you don't have to count its length yourself, so you can't get it wrong and go out of range. If you want both the index and the value, Chapter 6, Episode 13 introduces the more convenient `enumerate`.

## Recap

- `for x in array` takes out each value in turn.
- With a variable outside the loop that remembers "the answer so far", you can add up a total or find the largest value.
- Only use `for i in 0..length` when you need the index.
