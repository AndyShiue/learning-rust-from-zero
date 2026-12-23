# `Vec` Basics

## Goal of This Episode

Use an array whose length can change.

## Main Text

An array's length is fixed at compile time. When you don't know how many values there will be, use a `Vec`:

```rust,editable
fn main() {
    let mut scores = Vec::new();
    scores.push(85);
    scores.push(92);
    scores.push(78);

    println!("{:?}", scores);
    println!("The first is {}, and there are {} in total", scores[0], scores.len());
}
```

- `Vec::new()` creates an empty `Vec`.
- `push(value)` adds one at the end.
- `len()` tells you how many there are now. `is_empty()` asks "is it empty?", and `String` has both of these methods too.
- `scores[0]` takes a value by index just like an array, and panics just the same when out of range.

If you have values from the start, `vec!` is quicker:

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];
    let zeros = vec![0; 5]; // Five 0s
    println!("{:?} {:?}", scores, zeros);
}
```

### How Do You Write Its Type?

A `Vec` holding `i32`s has type `Vec<i32>`, and one holding `String`s is a `Vec<String>`. What goes in the angle brackets is "what it holds". This notation is called generics. Chapter 5 introduces it from the beginning; being able to read it is enough for now.

A `Vec` can only hold one type. At `Vec::new()`, it isn't known yet what it will hold, so Rust infers that from the first value you `push` later.

### It's the Same Kind of Thing as `String`

```ignore
scores
|-- location ---> 85, 92, 78 on the heap, with one empty slot
|-- length: 3
+-- capacity: 4
```

A `Vec` keeps its contents on the heap too, and moves to a larger place when they no longer fit. In fact, a `String` is just a `Vec` made for holding text, so almost everything that's true of `String` is true of `Vec`: it moves, it can be cloned, and it may move house when it grows.

### Collecting Data from Input

The advantage of a changeable length is clearest in a program like this:

```rust,no_run
fn main() {
    let mut scores = Vec::new();

    loop {
        println!("Enter a score, or -1 to finish:");
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("Failed to read input");
        let score = input.trim().parse::<i32>().expect("Not a number");

        if score == -1 {
            break;
        }
        scores.push(score);
    }

    println!("You entered {} scores: {:?}", scores.len(), scores);
}
```

Look at `read_line(&mut input)` again. It should make complete sense now: `input` is lent to `read_line` through a mutable reference, so that it can add the string it reads.

## Recap

- A `Vec` is an array whose length can change, with its contents on the heap.
- Create one with `Vec::new()` or `vec![...]`, add to it with `push`, and get the count with `len`.
- Its type is written `Vec<i32>`, with what it holds in the angle brackets.
- `Vec` and `String` work in almost the same way.
