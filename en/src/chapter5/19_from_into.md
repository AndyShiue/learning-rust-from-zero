# `From<T>` / `Into<T>`

## Goal of This Episode

Convert between types in the standard way.

## Main Text

`From<T>` means "can be made **from** a `T`":

```rust,editable
struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 1.8 + 32.0)
    }
}

fn main() {
    let f = Fahrenheit::from(Celsius(100.0));
    println!("{}", f.0); // 212

    let f: Fahrenheit = Celsius(37.0).into();
    println!("{}", f.0);
}
```

Does the look of `Fahrenheit::from(...)` seem familiar? That's what `String::from("Hello")` is: `String` implements `From<&str>`.

### `Into`: the Other Way Around

`Fahrenheit::from(c)` and `c.into()` do the same thing, just told from different points of view:

- `from`: "Fahrenheit, please make yourself **from** this Celsius."
- `into`: "Celsius, please turn **into** a Fahrenheit."

We only wrote `From`, and `into` came for free: another blanket implementation. So you only ever need to implement `From`.

When using `into()`, you have to let Rust know what the target is, for example by annotating the variable's type.

### Making Parameters Easier to Use

```rust,editable
struct Robot {
    name: String,
}

impl Robot {
    fn new(name: impl Into<String>) -> Self {
        Self { name: name.into() }
    }
}

fn main() {
    let a = Robot::new("Tin");
    let b = Robot::new(String::from("Copper"));
    println!("{} {}", a.name, b.name);
}
```

`impl Into<String>` is "anything that can be turned into a `String`", so you can pass in either a `&str` or a `String` directly. You'll see this a lot in other people's libraries (code written for everyone to use).

### Conversions That May Fail

An `i32` always fits in an `i64`, but not necessarily the other way around. For conversions that may fail, there are `TryFrom` and `TryInto`, which give you a `Result`:

```rust,editable
fn main() {
    let small: i64 = i64::from(300);
    println!("{}", small);

    println!("{:?}", u8::try_from(200)); // Ok(200)
    println!("{:?}", u8::try_from(300)); // Fails: a u8 only goes up to 255
}
```

As before, you only need to implement `TryFrom` to get `TryInto` automatically, which lets you write `value.try_into()`.

### `?` Converts Errors for You

Episode 11 said that the error types must match for `?` to work. More precisely, when it meets an `Err(e)`, `?` first calls `From` on `e` and then returns. So as long as you implement `From` for your own error type, there's no need to convert by hand:

```rust,editable
#[derive(Debug)]
enum MyError {
    NotANumber,
    Negative,
}

impl From<std::num::ParseIntError> for MyError {
    fn from(_: std::num::ParseIntError) -> Self {
        MyError::NotANumber
    }
}

fn parse_age(text: &str) -> Result<i32, MyError> {
    let age = text.parse::<i32>()?; // On failure, automatically becomes a MyError
    if age < 0 {
        return Err(MyError::Negative);
    }
    Ok(age)
}

fn main() {
    println!("{:?}", parse_age("20"));
    println!("{:?}", parse_age("twenty"));
    println!("{:?}", parse_age("-5"));
}
```

`ParseIntError` is the error type you get when `parse::<i32>()` fails.

## Recap

- Implement `From<A> for B`, and you can use `B::from(a)`, and automatically `a.into()` as well.
- Always implement `From`; there's no need to write `Into` yourself.
- For conversions that may fail, use `TryFrom` and `TryInto`, whose result is a `Result`.
- `?` uses `From` to convert the error type automatically.
