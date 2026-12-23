# `String`

## Goal of This Episode

Meet the first type that keeps its data on the heap.

## Main Text

A string written in double quotes is a `&str`. Its contents are fixed when the program is written, so it can't grow or be changed.

To create or change a string at runtime, use a `String`:

```rust,editable
fn main() {
    let mut s = String::from("milk");
    s.push_str(", eggs");
    s.push('.');
    println!("{}", s); // milk, eggs.
}
```

- `String::from("milk")` puts the contents of a string on the heap and creates a `String`.
- `push_str(...)` adds another string to the end.
- `push(...)` adds a single `char` to the end.

To change it, the variable must be `let mut`.

### What It Looks Like in Memory

```ignore
s
|-- location ---> "milk, eggs." on the heap
|-- length: 11
+-- capacity: 20
```

The `String` itself is just three numbers on the stack: where the contents are, how long they are, and how much that space can hold at most (Rust decides the actual capacity, so it won't necessarily be 20). The contents themselves are on the heap.

When you add another string and there isn't enough space, the `String` asks for a larger piece, moves the contents over, and gives back the old one. It handles all of this by itself. For now, remember that **it may move house when it grows**; we'll need that later.

### `format!`: Building Strings out of Values

`format!` is used just like `println!`, except that instead of printing, it gives you a `String`:

```rust,editable
fn main() {
    let name = "Ming";
    let score = 95;
    let message = format!("{} scored {} points", name, score);
    println!("{}", message);
}
```

### Who Gives the Space Back?

The owner of the `String`. When the variable goes out of scope, its space on the heap is given back automatically:

```rust,editable
fn main() {
    {
        let s = String::from("some temporary text");
        println!("{}", s);
    } // s goes out of scope, and its space on the heap is given back here
    println!("Carrying on with other things");
}
```

## Recap

- A `String` is a string that can grow and be changed, with its contents on the heap.
- Create one with `String::from("...")`, add a string with `push_str`, and add a `char` with `push`.
- `format!` is written like `println!`, but returns a `String`.
- When space runs out, a `String` automatically moves to a larger place.
- When the owner goes out of scope, the space on the heap is given back automatically.
