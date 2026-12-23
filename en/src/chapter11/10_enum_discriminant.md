# `enum` Discriminants

## Goal of This Episode

Learn about the numbers behind the variants.

## Main Text

In memory, an `enum` has to record which variant it currently is. It does this with an integer, called the **discriminant**.

For an `enum` that carries no data, you can see it with `as`:

```rust,editable
enum Direction {
    North, // 0
    East,  // 1
    South, // 2
    West,  // 3
}

fn main() {
    println!("{}", Direction::South as i32); // 2
}
```

By default, it starts from 0 and goes up by 1 each time.

### Specifying It Yourself

```rust,editable
enum HttpStatus {
    Ok = 200,
    NotFound = 404,
    ServerError = 500,
}

enum Level {
    Low = 10,
    Middle, // 11, one more than the previous one
    High,   // 12
}

fn main() {
    println!("{}", HttpStatus::NotFound as i32);
    println!("{}", Level::High as i32);
}
```

It's suitable to specify it yourself when the number itself means something, for example when it's written to a file, or when it's a code agreed upon with other programs. Then the numbers don't change when you reorder the variants.

### Specifying the Type That Stores It

```rust,editable
#[repr(u8)]
enum Color {
    Red = 1,
    Green = 2,
}

fn main() {
    println!("{} {}", Color::Red as u8, Color::Green as u8);
}
```

`#[repr(u8)]` requires it to be stored as a `u8`. Normally, just leave it to the compiler. You only need this when communicating with other languages.

### Converting Back from a Number

There's no way to turn a number directly back into an `enum` with `as`, because `5` may not be any of the variants at all. `TryFrom` from the previous episode is just right for this:

```rust,editable
#[derive(Debug)]
enum Color {
    Red = 1,
    Green = 2,
}

impl TryFrom<u8> for Color {
    type Error = String;

    fn try_from(n: u8) -> Result<Self, String> {
        match n {
            1 => Ok(Color::Red),
            2 => Ok(Color::Green),
            _ => Err(format!("there's no color with number {}", n)),
        }
    }
}

fn main() {
    println!("{:?} {:?}", Color::try_from(2), Color::try_from(9));
}
```

An `enum` that carries data has a discriminant too, but you can't get it with `as`. If you need to know which one it is, just use `match`.

## Recap

- Each variant has an integer number, starting from 0 by default.
- For an `enum` without data, you can get the number with `as`, and specify it with `=`.
- To convert from a number back to an `enum`, handle it yourself with `TryFrom`.
