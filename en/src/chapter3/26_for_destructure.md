# Destructuring in `for` Loops

## Goal of This Episode

Take each element apart as you iterate.

## Main Text

The spot between `for` and `in` is a pattern as well:

```rust,editable
fn main() {
    let students = [("Ming", 85), ("Hua", 92), ("Mei", 78)];

    for (name, score) in students {
        println!("{}: {} points", name, score);
    }
}
```

Each round takes out one tuple and immediately splits it into `name` and `score`. It's as if the first line inside the braces were `let (name, score) = element;`.

`struct`s work too:

```rust,editable
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let path = [
        Point { x: 0, y: 0 },
        Point { x: 1, y: 2 },
        Point { x: 3, y: 4 },
    ];

    for Point { x, y } in path {
        println!("Passing through ({}, {})", x, y);
    }
}
```

As you iterate over all kinds of data from now on, you'll see the shape `for (a, b) in ...` very often.

## Recap

- The variable in a `for` can be a pattern, and every round takes the element apart.
- The most common form is `for (a, b) in ...`.
