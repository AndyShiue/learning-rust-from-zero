# Slices: `&[T]`

## Goal of This Episode

Look at one section of an array without copying the data.

## Main Text

A week has seven days of temperatures. What if we only want to deal with three of them? We can use a **slice**:

```rust,editable
fn main() {
    let temps = [28, 30, 31, 29, 27, 33, 32];
    let midweek = &temps[2..5];
    println!("{:?}", midweek); // [31, 29, 27]
}
```

`2..5` is a range, from index 2 up to just before index 5, which means 2, 3, and 4.

### A Slice Is Like a Window

A slice **doesn't copy the data out**. It only points at a section of the original array:

```ignore
temps    [28, 30, 31, 29, 27, 33, 32]
                  ^^^^^^^^^^
midweek           looks from here, and sees 3 of them
```

It's like looking through a window at things in a room: the things are still in the room. So creating a slice is fast, no matter how large the original array is.

### The `&` in Front

`&` means "let me borrow this and have a look", not "I'm taking this". That's the topic of Chapter 4, Episode 8. For now, just remember to put `&` in front of a slice.

### Leaving Out the Ends

```rust,editable
fn main() {
    let a = [1, 2, 3, 4, 5];
    println!("{:?}", &a[..3]);   // [1, 2, 3], from the start
    println!("{:?}", &a[3..]);   // [4, 5], all the way to the end
    println!("{:?}", &a[1..=3]); // [2, 3, 4], including index 3
    println!("{:?}", &a[..]);    // Everything
}
```

If the range goes past the end of the array, the program panics here as well.

### The Type of a Slice

A slice of `i32`s has type `&[i32]`, with **no length**:

```rust,editable
fn main() {
    let a = [1, 2, 3, 4, 5];
    let part: &[i32] = &a[1..4];

    for x in part {
        println!("{}", x);
    }
}
```

The slice itself remembers how many values it sees, but the length isn't part of its type. Whether it sees 2 values or 5, its type is `&[i32]`. We'll make use of this in the next episode.

In `&[T]` in the title, `T` stands for "any type". A slice looking at an array of `bool`s is a `&[bool]`, and so on.

(When you iterate over a slice, the `x` you get is actually borrowed too. It makes no difference when printing. Chapter 4, Episode 14 explains it.)

### Types Can Be Nested

So far, we've seen two groups of types:

- **Basic types**: `i32`, `f64`, `bool`, and `char`, each of which is one simple value.
- **Compound types**: tuples, arrays, and slices, which are built out of other types.

You can put anything inside a compound type, including another compound type:

```rust,editable
fn main() {
    let points: [(i32, i32); 3] = [(0, 0), (3, 4), (5, 1)];
    let last_two: &[(i32, i32)] = &points[1..];

    println!("{:?}", last_two);  // [(3, 4), (5, 1)]
    println!("{}", points[1].0); // 3
}
```

When you see a long type, take it apart layer by layer from the outside in: `[(i32, i32); 3]` is an array with 3 elements, each of which is an `(i32, i32)`. Taking values out follows the same order: `points[1]` gets the second point, and then `.0` gets its x.

## Recap

- `&a[start..end]` creates a slice that doesn't include the end; both the start and the end can be left out.
- A slice doesn't copy data; it only looks at a section of the original array, like a window.
- Its type is `&[i32]`, without a length.
- You can iterate over a slice with `for` too.
- Tuples, arrays, and slices can be nested; read them from the outside in.
