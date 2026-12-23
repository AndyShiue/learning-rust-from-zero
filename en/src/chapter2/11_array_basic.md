# Array Basics

## Goal of This Episode

Line up many values of the same type in a row.

## Main Text

To store a week's temperatures, you don't need to think of seven variable names:

```rust,editable
fn main() {
    let temps = [28, 30, 31, 29, 27, 33, 32];

    println!("{:?}", temps);
    println!("First day: {}", temps[0]);
    println!("Last day: {}", temps[6]);
}
```

This row of values in square brackets is called an **array**, and each value inside is called an **element**. To take one out, write `[number]` after the array. That number is called an **index**. As with tuples, it starts at 0, so seven values have indexes 0 to 6.

To print a whole array, use `{:?}`.

### How It Differs from a Tuple

| | Tuple | Array |
|---|---|---|
| Types of the values | Can differ | **Must be the same** |
| Good for | A few values with different meanings | Many values of the same kind |
| Taking a value | `t.0` | `a[0]`, and the index can be a variable |

### The Type of an Array

It's written `[Type; length]`. The length is part of the type, so `[i32; 3]` and `[i32; 5]` are different types:

```rust,editable
fn main() {
    let scores: [i32; 3] = [85, 92, 78];
    let zeros = [0; 5]; // Five 0s
    println!("{:?} {:?}", scores, zeros);
}
```

`[0; 5]` is a quick way to create an array: the value goes before the semicolon, and how many you want goes after it.

### An Index Has Type `usize`

When you write `temps[0]` directly, you don't need to think about types. But if the index is in a variable, it must be a `usize`:

```rust,editable
fn main() {
    let temps = [28, 30, 31];
    let day: usize = 1; // Change this to i32, and it won't compile
    println!("{}", temps[day]);
}
```

Chapter 1, Episode 16 said we'd be seeing a lot of `usize`, and this is where. A position can't be negative, so its type has no minus sign. If you don't write a type, as in `let day = 1;`, Rust sees that it's used as an index and infers `usize` on its own.

### Changing One of the Slots

```rust,editable
fn main() {
    let mut seats = [false; 4];
    seats[2] = true;
    println!("{:?}", seats); // [false, false, true, false]
}
```

### When the Index Is out of Range

```rust,should_panic
fn main() {
    let temps = [28, 30, 31];
    let mut day = 0;
    while day < 10 {
        println!("{}", temps[day]); // Goes wrong when day is 3
        day += 1;
    }
}
```

After printing three temperatures, `temps[3]` doesn't exist, so the program stops immediately and prints an error message. Stopping on the spot because something happened that never should have is called a **panic**.

If you wrote `temps[10]` directly, the compiler would see the problem at a glance and refuse to compile. Only when the index can't be known until the program runs, as here, is the check left until runtime.

Stopping may sound terrible, but some languages would calmly read whatever unrelated data sits next door and carry on with a wrong value. That makes the problem much harder to find.

## Recap

- Create an array with `[value, value, ...]`; all the values must have the same type.
- Read or change a value with `a[index]`; indexes start at 0.
- An index stored in a variable must be a `usize`.
- The type looks like `[i32; 5]`, and the length is part of the type; `[0; 5]` creates five 0s.
- An index out of range causes a **panic**, and the program stops immediately.
