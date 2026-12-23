# Number Types

## Goal of This Episode

Meet Rust's various number types, and see how floating-point numbers differ from integers.

## Main Text

### Why Are There So Many Kinds of Integers?

Computers store data as 0s and 1s, and a single 0 or 1 is called a **bit**. The more bits you use, the wider the range of numbers you can store, and the more space they take up. Rust lets you choose:

| Can be negative | Can't be negative | Bits | Range of the left column |
|------|------|--------|-------------|
| `i8` | `u8` | 8 | -128 ~ 127 |
| `i16` | `u16` | 16 | -32,768 ~ 32,767 |
| `i32` | `u32` | 32 | about ±2.1 billion |
| `i64` | `u64` | 64 | about ±9.2 quintillion |
| `i128` | `u128` | 128 | astronomical |
| `isize` | `usize` | depends on the computer | mostly 64 bits on today's computers |

`i` stands for integer, and `u` stands for unsigned, meaning there's no minus sign. With the same 8 bits, `u8` doesn't have to reserve room for negative numbers, so its range is 0 ~ 255.

**If you're not sure which one to use, use `i32`.** We'll deal with the others when we meet them, especially `usize`, which shows up a lot when we count "which one" something is.

### Floating-point Numbers

There are two floating-point types, `f32` and `f64`. We normally use `f64` because it's more precise: `f32` remembers about 7 digits, while `f64` remembers about 15.

Dividing floating-point numbers keeps the fractional part:

```rust,editable
fn main() {
    println!("{}", 10 / 3);     // 3
    println!("{}", 10.0 / 3.0); // 3.3333333333333335
}
```

`10` is an integer and `10.0` is a floating-point number. That decimal point makes all the difference.

The final `5` in the result looks odd, but Rust didn't make a mistake. Computers store fractions in binary, and some numbers can't be represented exactly, just as you can never finish writing 1/3 in decimal. This is the most famous example:

```rust,editable
fn main() {
    println!("{}", 0.1 + 0.2); // 0.30000000000000004
}
```

Almost every programming language does this. It's enough to know that it happens.

Also, printing `6.0 / 2.0` with `{}` gives `3`, not `3.0`. Its type is still `f64`; the `.0` is only left out when printing.

### You Can't Mix Different Types Directly

```rust,compile_fail
fn main() {
    let a: i32 = 5;
    let b: i64 = 10;
    println!("{}", a + b); // Error: an i32 and an i64 can't be added together
}
```

Not even when both are integers. Rust generally won't convert types behind your back, because a conversion can sometimes change the number. It wants you to make that decision.

### What If a Number Goes out of Range?

The largest number a `u8` can hold is 255. If a calculation comes to 256, it doesn't fit, and this is called **overflow**. During development, Rust stops the program on the spot and tells you there was an overflow, rather than silently handing you a strange number.

So when you pick a type, think about how large the number might get. The usual `i32` covers plus or minus 2.1 billion, which is normally more than enough.

### Writing the Type Right After a Number

```rust,editable
fn main() {
    let a = 5u8;
    let b = 2.0f32;
    println!("{} {}", a, b);
}
```

`5u8` means "a 5 whose type is `u8`". It has the same effect as `let a: u8 = 5;`.

## Recap

- Integer types starting with `i` can be negative, and those starting with `u` can't; normally, use `i32`.
- For floating-point numbers, normally use `f64`; division keeps the fractional part, but there may be tiny errors.
- Different number types can't be mixed directly in a calculation.
- A result outside the type's range is called overflow, and during development it stops the program immediately.
- You can write `5u8` to give a number's type directly.
