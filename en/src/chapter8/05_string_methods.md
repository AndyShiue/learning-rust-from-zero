# String Methods

## Goal of This Episode

Get to know the common methods for processing strings.

## Main Text

`&str` has all of these methods, so you can use them on a `String` too.

### Checking and Searching

```rust,editable
fn main() {
    let s = "report-2026.txt";
    println!("{}", s.contains("2026"));       // true
    println!("{}", s.starts_with("report"));  // true
    println!("{}", s.ends_with(".txt"));      // true
    println!("{:?}", s.find('-'));            // Some(6)
    println!("{:?}", s.strip_suffix(".txt")); // Some("report-2026")
}
```

What `find` returns is the byte position, which you can use for slicing. `strip_suffix` and `strip_prefix` remove the ending or the beginning, and return `None` if it doesn't match.

### Splitting

```rust,editable
fn main() {
    let line = "Ming,85,Taipei";
    let parts: Vec<&str> = line.split(',').collect();
    println!("{:?}", parts);

    let words: Vec<&str> = "  What   a nice  day ".split_whitespace().collect();
    println!("{:?}", words);

    if let Some((key, value)) = "volume=80".split_once('=') {
        println!("{} is {}", key, value);
    }

    for line in "The first line\nThe second line".lines() {
        println!("> {}", line);
    }
}
```

- `split(separator)`: splits into many pieces and returns an iterator.
- `split_whitespace()`: splits at whitespace, counting several spaces in a row as one.
- `split_once(separator)`: makes only one cut and gives you the parts before and after it, which is great for formats like `key=value`.
- `lines()`: one line at a time.

What you get are all `&str`s. They just look at different parts of the original string, and nothing is copied.

### Tidying Up and Replacing

```rust,editable
fn main() {
    println!("[{}]", "  Hello  ".trim()); // [Hello]
    println!("{}", "Hello".to_uppercase()); // HELLO
    println!("{}", "Hello".to_lowercase()); // hello
    println!("{}", "1-2-3".replace('-', "/")); // 1/2/3
    println!("{}", "ha".repeat(3)); // hahaha
    println!("{}", vec!["a", "b"].join("+")); // a+b
}
```

`trim` returns a `&str`, because it only looks at the part in the middle. If you only want to tidy one side, there are `trim_start` and `trim_end`. The others produce a new `String` and leave the original string unchanged.

### The Trap of Length

```rust,editable
fn main() {
    let s = "Rust café";
    println!("{}", s.len());           // 10, the number of bytes
    println!("{}", s.chars().count()); // 9, the number of characters

    for (i, c) in s.char_indices() {
        println!("{} starts at byte {}", c, i);
    }
}
```

Chapter 2, Episode 15 said that a plain English letter takes 1 byte, an accented letter such as `é` usually takes 2, and an emoji takes even more. This set of rules for storing text as bytes is called **UTF-8**. `len()` counts bytes; to count characters, use `chars().count()`. If you really want to look at the bytes one by one, there's also `bytes()`.

This is also why you can't write `s[0]` to get the first character. Rust isn't sure whether you want the first byte or the first character, so it asks you to be clear. `s.chars().next()` gets you the first character, as an `Option<char>`.

### Putting It Together

```rust,editable
fn parse_line(line: &str) -> Option<(String, i32)> {
    let (name, score) = line.split_once(',')?;
    let score = score.trim().parse().ok()?;
    Some((name.trim().to_string(), score))
}

fn main() {
    println!("{:?}", parse_line("Ming, 85"));
    println!("{:?}", parse_line("Hua"));
}
```

In just three lines, it handles splitting, trimming, converting to a number, and two possible failures. If you understand this function, everything we've learned so far has come together.

## Recap

- Checking: `contains`, `starts_with`, `find`, and `strip_prefix`.
- Splitting: `split`, `split_whitespace`, `split_once`, and `lines`, none of which copy the string.
- Tidying up: `trim`, `replace`, `to_uppercase`, and `join`.
- `len()` is the number of bytes; for the number of characters, use `chars().count()`.
