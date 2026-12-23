# Block Expressions

## Goal of This Episode

Learn that a pair of braces produces a value all by itself.

## Main Text

```rust,editable
fn main() {
    let area = {
        let width = 5;
        let height = 3;
        width * height
    };
    println!("{}", area); // 15
}
```

A pair of braces is called a **block**. It runs the code inside in order, and `width * height`, the last thing with no semicolon, is the value of the whole block. `width` and `height` disappear when we leave the braces, so they don't get in the way outside.

We've actually been using this rule for a long time. The braces of a function and the braces of an `if` are both blocks, so "the last line without a semicolon is the value" holds everywhere. It isn't several rules; it's the same one.

### Inside an Arm of a `match`

When an arm needs to do several things, give it a block:

```rust,editable
enum Season {
    Spring,
    Summer,
    Autumn,
    Winter,
}

fn main() {
    let season = Season::Summer;

    let temperature = match season {
        Season::Spring => 22,
        Season::Summer => {
            println!("Remember to drink plenty of water");
            35
        }
        Season::Autumn => 18,
        Season::Winter => 8,
    };

    println!("About {} degrees", temperature);
}
```

The arm for `Summer` prints a reminder first, then produces 35.

When an arm ends with a closing brace, the comma after it can be left out. For an arm on a single line, the comma can't be left out (unless it's the last one).

## Recap

- A pair of braces is a block, and the last thing in it without a semicolon is its value.
- The braces of functions, `if`s, and `match` arms all follow the same rule.
- Use `=> { ... }` when an arm needs to do several things; the comma after it is optional.
