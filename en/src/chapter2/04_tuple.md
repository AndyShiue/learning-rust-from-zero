# Tuples

## Goal of This Episode

Tie several values together as a group.

## Main Text

A point has two coordinates, x and y; a product has a name and a price. When values always appear together like this, you can tie them together with a **tuple**:

```rust,editable
fn main() {
    let product = ("Apple", 30, true);

    println!("Name: {}", product.0);
    println!("Price: {}", product.1);
    println!("In stock: {}", product.2);
}
```

Wrap the values in parentheses and separate them with commas. Each value can have a different type.

To take a value out, write a dot followed by its number. **Numbering starts at 0**, so the first value is `.0`. Counting from 0 is a common habit in programming languages, and it's the same for arrays later on.

### The Type of a Tuple

Write the types of the values in order, inside parentheses:

```rust,editable
fn main() {
    let point: (i32, i32) = (3, 4);
    let mut mixed: (i32, f64, bool) = (1, 2.5, true);

    mixed.0 = 100; // With mut, you can change the values inside
    println!("{} {} {}", point.0, point.1, mixed.0);
}
```

### Two Special Tuples

A tuple with **only one value** needs a comma after it: `(5,)`. Without the comma, `(5)` is just a 5 in parentheses. The type needs the comma as well: `(i32,)`.

A tuple with **nothing at all** is written `()` and is called the **unit**. It's a type, and that type has only one value, which is also written `()`. It may look useless, but Rust uses it to mean "there's no meaningful value here", and we'll run into it when we get to functions.

## Recap

- A tuple ties several values together in parentheses, and their types can differ.
- Take out the values inside with `.0`, `.1`, and so on; numbering starts at 0.
- The type is written like `(i32, f64, bool)`.
- A one-value tuple is written `(5,)`; `()` is the unit, meaning there's no meaningful value.
