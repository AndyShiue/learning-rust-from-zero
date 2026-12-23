# Format Strings in Depth

## Goal of This Episode

Control how `println!` output looks.

## Main Text

> Supplements Chapters 1 and 2. All of this works in macros such as `format!`, `print!`, and `panic!` too.

### Writing Variable Names Directly

```rust,editable
fn main() {
    let name = "Ming";
    let age = 10;
    println!("{name} is {age} years old");
    println!("{name:?}"); // With :?, it's Debug
}
```

Only **variable names** can go in the braces, not expressions such as `{age + 1}` or `{user.name}`. Those still have to go at the end, and you can mix the two:

```rust,editable
fn main() {
    let name = "Ming";
    let age = 10;
    println!("{name} will be {} next year", age + 1);
}
```

### Specifying Which One

```rust,editable
fn main() {
    println!("{0} and {1}, {1} and {0}", "A", "B");
    println!("{who} says {what}, and {who} leaves", who = "Ming", what = "bye");
}
```

This is handy when the same value appears many times.

### Decimal Places

```rust,editable
fn main() {
    let price = 12.3456;
    println!("{:.2}", price); // 12.35, two decimal places
    println!("{price:.0}");   // 12
}
```

What follows the colon is the format. `.2` means two digits after the decimal point, with rounding.

### Width and Alignment

```rust,editable
fn main() {
    println!("[{:5}]", 42);     // [   42], numbers go to the right by default
    println!("[{:<5}]", 42);    // [42   ], to the left
    println!("[{:^6}]", "ab");  // [  ab  ], centered
    println!("[{:>6}]", "ab");  // [    ab], to the right
    println!("[{:*^6}]", "ab"); // [**ab**], filled with *
    println!("[{:05}]", 42);    // [00042], padded with 0s in front
}
```

The direction of `<`, `^`, and `>` is the side the text goes to. This is great for printing tables, though emoji and Chinese characters appear wider on the screen, so they won't necessarily line up.

The width can also come from a variable, followed by a `$`: `{:>width$}`.

### Other Bases

```rust,editable
fn main() {
    let n = 255;
    println!("{:x} {:X}", n, n);   // ff FF, hexadecimal
    println!("{:o}", 8);           // 10, octal
    println!("{:b}", 5);           // 101, binary
    println!("{:08b}", 5);         // 00000101, padded to eight digits
    println!("{:#x} {:#b}", n, 5); // 0xff 0b101, with the prefix
}
```

### Printing Braces

Write two, and you get one:

```rust,editable
fn main() {
    println!("{{}}"); // {}
}
```

The complete rules are in the [official documentation](https://doc.rust-lang.org/std/fmt/). There's no need to memorize them; look them up when you need them.

## Recap

- `{name}` prints a variable directly, but it can't hold an expression.
- What follows the colon is the format: `{:.2}` for decimal places, `{:>8}` for width and alignment, and `{:05}` for padding with 0s.
- `{:x}` is hexadecimal, and `{:b}` is binary.
- `{{` and `}}` print braces.
