# Range Patterns

## Goal of This Episode

Match against a range.

## Main Text

In Chapter 1, Episode 11, we worked out a grade with a chain of `else if`s. With `match`, it's much tidier:

```rust,editable
fn main() {
    let score = 85;

    let grade = match score {
        90..=100 => 'A',
        80..90 => 'B',
        70..80 => 'C',
        0..70 => 'F',
        _ => '?',
    };

    println!("{}", grade); // B
}
```

Ranges are written the same way as for `for`: `..=` includes the end, and `..` doesn't.

You can also write only one side:

```rust,editable
fn main() {
    let temperature = 36;

    match temperature {
        ..0 => println!("Below zero"),
        0..=30 => println!("Not bad"),
        31.. => println!("Hot"),
    }
}
```

`..0` is anything below 0, and `31..` is 31 and above. Together, these three cover exactly all the integers, so there's no need for a `_`. The compiler really does check that there are no gaps in between.

### Ranges of `char`

```rust,editable
fn main() {
    let c = 'g';

    match c {
        'a'..='z' => println!("A lowercase English letter"),
        'A'..='Z' => println!("An uppercase English letter"),
        '0'..='9' => println!("A digit"),
        _ => println!("Something else"),
    }
}
```

### Don't Mix Up the Two Kinds of `..`

- The `..` in `Robot { battery, .. }`: ignore the remaining fields.
- The `..` in `80..90`: from here to there.

To tell them apart, look at **whether there's a number or a character next to it**.

## Recap

- A pattern can be a range: `80..90` (without the end) or `90..=100` (with the end).
- You can write only one side: `..0` or `31..`.
- Both numbers and `char`s work.
