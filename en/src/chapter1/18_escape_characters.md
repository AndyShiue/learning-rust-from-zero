# Escape Characters

## Goal of This Episode

Put special characters, such as line breaks and double quotes, into strings.

## Main Text

A string uses `"` to mark where it begins and ends. So what if you need a `"` inside it? Put a backslash in front:

```rust,editable
fn main() {
    println!("She said: \"Hello!\"");
}
```

`\"` tells the compiler, "this double quote is part of the string, not the end of it." It prints `She said: "Hello!"`.

Something written with a leading backslash `\` like this is called an **escape character**. These are the common ones:

| Written as | Stands for |
|----------|------|
| `\"` | a double quote |
| `\'` | a single quote |
| `\n` | a new line |
| `\t` | a tab, often used to line things up |
| `\\` | the backslash itself |

```rust,editable
fn main() {
    println!("Name\tScore\nMing\t85\nHua\t92");
    println!("C:\\Users\\Andy");
}
```

The first `println!` prints a small table with three lines and two columns. The second prints `C:\Users\Andy`: since `\` already has a special use, you have to write two of them to print one.

### They Work in a `char` Too

`'\n'` is a new-line character. You type two symbols, but it counts as just **one** character.

Only the kind of quote used on the outside needs escaping on the inside. The other kind can be written as it is:

```rust,editable
fn main() {
    println!("It's a test"); // A ' inside a string needs no escape
    println!("{}", '"');     // A " inside a char needs no escape
    println!("{}", '\'');    // A ' inside a char does
}
```

## Recap

- Escape characters start with `\`: `\n` is a new line, `\t` a tab, `\\` a backslash, `\"` a double quote, and `\'` a single quote.
- They work in both strings and `char`s.
- Only the kind of quote that matches the outer ones needs escaping.
