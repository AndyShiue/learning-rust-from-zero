# `char`

## Goal of This Episode

Meet the type that holds "a single character".

## Main Text

A piece of text wrapped in double quotes is called a **string**. If you want just **one** character, use single quotes:

```rust,editable
fn main() {
    let grade: char = 'A';
    let word: char = 'é';
    let crab: char = '🦀';

    println!("{} {} {}", grade, word, crab);
}
```

This type is called `char`, short for character. An English letter, an accented letter, and this crab all fit into a `char`. The writing systems of the whole world are collected in one shared numbering system called **Unicode**, and a `char` holds one of its characters.

### Single and Double Quotes Aren't Interchangeable

- `'A'`: a `char`.
- `"A"`: a string that just happens to be one character long.

They're different types. Putting more than one character between single quotes doesn't compile:

```rust,compile_fail
fn main() {
    let c = 'AB'; // Error: a char can only hold one character
}
```

## Recap

- A `char` is a single character, written with **single quotes**: `'A'`, `'é'`, `'🦀'`.
- A string is a piece of text, written with **double quotes**: `"Hello"`.
- `'A'` and `"A"` are different types.
