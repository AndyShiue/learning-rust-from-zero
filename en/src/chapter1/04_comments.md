# Comments

## Goal of This Episode

Write notes in your code so that you and others can understand it.

## Main Text

**Comments** are text for people to read. The compiler ignores them completely.

### Single-line Comments: `//`

Everything from `//` to the end of the line is a comment:

```rust,editable
fn main() {
    // This entire line is a comment
    let x = 5; // A comment can also follow code
    println!("{}", x);
}
```

When you run it, only `5` is printed.

### Multi-line Comments: `/* */`

```rust,editable
fn main() {
    /*
        Everything wrapped in here
        is a comment,
        no matter how many lines there are
    */
    let x = 10;
    println!("{}", x);
}
```

### Switching Off a Line for a While

If you want to stop a line from running without deleting it, turn it into a comment. This is known as "commenting it out":

```rust,editable
fn main() {
    println!("Line one");
    // println!("Line two");
    println!("Line three");
}
```

Now only the first and third lines are printed. Remove the `//`, and the second one comes back. Later examples use this trick to include code that "breaks if you remove the `//`", so you can try it yourself.

### When Should You Write a Comment?

There's no need when the code already speaks for itself. Save comments for what the code can't show, especially **why it's done this way**. When you come back in a few months, you'll thank your present self.

## Recap

- `//` is a single-line comment, and `/* */` is a multi-line comment.
- The compiler ignores comments.
- You can use a comment to switch off a line of code for a while.
