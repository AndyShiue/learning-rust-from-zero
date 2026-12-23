# Number Literal Formats

## Goal of This Episode

Understand numbers written like `1_000_000` and `0xff`.

## Main Text

> Supplements Chapter 1.

A value written directly in a program is called a **literal**. The same number can be written in several ways.

### Separating with Underscores

```rust,editable
fn main() {
    let population = 23_000_000;
    println!("{}", population); // 23000000
}
```

The underscores are only for people to read, and Rust simply ignores them.

### Different Bases

```rust,editable
fn main() {
    println!("{}", 0xff);        // 255, hexadecimal
    println!("{}", 0b1010);      // 10, binary
    println!("{}", 0o17);        // 15, octal
    println!("{}", 0b1111_0000); // 240, underscores work here too
}
```

The numbers we normally use are decimal, where each digit can be one of ten possibilities, 0 to 9. Hexadecimal has sixteen, and the ones we're short of are written as `a` to `f`.

Hexadecimal is most often used for colors and bytes, because **two digits make exactly one byte**. For example, `0xff8800` is red `ff`, green `88`, and blue `00`.

The only difference between these notations is "how it's written". The number that gets stored is the same.

### Scientific Notation

```rust,editable
fn main() {
    println!("{}", 3e8);    // 300000000, a 3 followed by 8 zeros
    println!("{}", 1.5e-3); // 0.0015
}
```

Anything with an `e` is a floating-point number, even without a decimal point.

### Adding a Type

Chapter 1, Episode 16 said that you can put a type after a number. That works together with the notations above, as in `1_000u64`, `0xffu8`, and `3e8f32`. To make it clearer, you can also put an underscore in between: `0xff_u8`.

## Recap

- Underscores can separate digits and don't affect the value.
- `0x` is hexadecimal, `0b` is binary, and `0o` is octal.
- `3e8` is 3 × 10⁸, and its type is floating-point.
