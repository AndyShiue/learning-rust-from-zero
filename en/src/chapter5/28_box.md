# `Box<T>`

## Goal of This Episode

Put any value on the heap.

## Main Text

`Box<T>` is the simplest smart pointer: **one key, one safe**, with a `T` inside.

```rust,editable
fn main() {
    let b = Box::new(5);
    println!("{}", b);
} // The safe is returned automatically
```

```ignore
b ---> 5 on the heap
```

A value that stores "where something is" is called a **pointer**. A reference is a kind of pointer too. Besides remembering the location, a `Box` also **owns** the thing and is responsible for cleaning it up, so it's called a **smart pointer**.

There's not much point in using it for just a 5; the stack will do. But there are places where `Box` really is useful.

### Types Whose Size Can't Be Calculated

Suppose we want to represent a chain of numbers, where each link has a number followed by the next link:

```rust,compile_fail
enum List {
    Node(i32, List), // Error: its size is infinite
    End,
}
#
# fn main() {}
```

How big is a `List`? At the very least, it has to hold an `i32` plus another `List`. That `List` has to hold an `i32` plus another `List`... and the calculation never ends.

The solution is not to put the next link directly inside, but to put it in a safe and carry only the key:

```rust,editable
enum List {
    Node(i32, Box<List>),
    End,
}

fn sum(list: &List) -> i32 {
    match list {
        List::Node(n, rest) => n + sum(rest),
        List::End => 0,
    }
}

fn main() {
    let list = List::Node(1, Box::new(List::Node(2, Box::new(List::End))));
    println!("{}", sum(&list)); // 3
}
```

However big the thing in the safe is, the key is always the same size, so the size of a `List` can now be calculated. A type that "contains itself" like this is called a **recursive type**. Folders inside folders and replies under replies all have this shape.

(What we `match` on, `list`, is a `&List` reference, so the `n` and `rest` we take out automatically become references too, and nothing gets moved away.)

### Other Uses

- **Very large data**: the stack doesn't have much space, so data that's too large is better kept on the heap. Besides, moving a `Box` only moves the location, not the whole data.
- **Values whose real type isn't known**: `dyn Trait` in Chapter 11 uses this.

### Ownership Works as Usual

A `Box` has only one key, so it moves; it isn't `Copy`. When you `clone` it, the value inside is cloned into a new safe along with it.

## Recap

- `Box<T>` puts a value on the heap and owns it.
- A key has a fixed size, so recursive types need to be wrapped in a `Box`.
- A `Box` moves, and the value inside is cleaned up automatically when the `Box` goes out of scope.
