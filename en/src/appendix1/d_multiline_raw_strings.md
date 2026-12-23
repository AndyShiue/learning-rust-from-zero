# Multiline Strings & Raw String Literals

## Goal of This Episode

Understand `r#"..."#`, and write strings that span many lines.

## Main Text

> Supplements Chapter 1.

### Just Start a New Line

```rust,editable
fn main() {
    let poem = "Twinkle, twinkle, little star,
How I wonder what you are.";
    println!("{}", poem);
}
```

You can start a new line right inside the double quotes, and the line break becomes part of the string. If the next line is indented, those spaces count too.

### Just Wrapping the Line

If the string is too long, and you want to split it over two lines in the program while printing it as one, put a `\` at the end of the line:

```rust,editable
fn main() {
    let text = "This is a very long piece of text, \
                but it prints as a single line.";
    println!("{}", text);
}
```

The `\` swallows the line break and the spaces at the beginning of the next line.

### Raw Strings

When a string has many `\`s or `"`s, escaping every one of them makes it tiring to read. Add an `r`, and the `\`s inside are just ordinary characters:

```rust,editable
fn main() {
    println!("C:\\Users\\new"); // The usual way
    println!(r"C:\Users\new");  // A raw string, with the same result
}
```

If there are double quotes inside as well, add a `#`:

```rust,editable
fn main() {
    let json = r#"{"name": "Ming", "age": 10}"#;
    println!("{}", json);
}
```

It starts with `r#"` and doesn't end until it meets `"#`, so a `"` in the middle is no problem. If the string happens to contain `"#` too, use more `#`s: `r##"..."##`. There just have to be the same number at both ends.

Raw strings are often used for JSON, Windows paths, regular expressions, and long passages of explanatory text.

## Recap

- A string can span lines directly; a `\` at the end of a line only wraps it, without a line break.
- Inside `r"..."`, a `\` isn't treated as an escape.
- Inside `r#"..."#`, you can also use double quotes directly.
