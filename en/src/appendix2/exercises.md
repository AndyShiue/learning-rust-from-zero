# Appendix II Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. A Default Nickname

Fix it · after "`'a: 'b`"

```rust,editable,compile_fail
fn nickname<'n, 'd>(name: Option<&'n str>, default: &'d str) -> &'n str {
    match name {
        Some(n) => n,
        None => default,
    }
}

fn main() {
    let default = String::from("Guest");
    println!("{}", nickname(Some("An"), &default));
    println!("{}", nickname(None, &default));
}
```

Don't merge the two lifetimes into one. Make it compile by only adding a condition.

<details>
<summary>Hint</summary>

The return type says that the result can live as long as `'n`. In the `None` case, how long is what's returned guaranteed to live?

</details>

<details>
<summary>Answer</summary>

```rust
fn nickname<'n, 'd>(name: Option<&'n str>, default: &'d str) -> &'n str
where
    'd: 'n,
{
    match name {
        Some(n) => n,
        None => default,
    }
}

fn main() {
    let default = String::from("Guest");
    println!("{}", nickname(Some("An"), &default));
    println!("{}", nickname(None, &default));
}
```

`'d: 'n` says "the default nickname lives at least as long as `'n`", so it can be shortened to a `&'n str` and returned.

This function would actually work with a single lifetime too: write `&'a str` for both parameters, and the compiler automatically shortens the longer one. You mostly need to write them separately when something else is wrapped around the references.

</details>

## 2. Can It Be Shortened?

Think about it · after "Variance"

Suppose that what's needed is a type with `&'short str` inside. Which of these can be used directly?

1. `Option<&'static str>`
2. `&mut Vec<&'static str>`
3. `Cell<&'static str>`
4. `Box<&'static str>`

What bad thing would happen if number 2 were allowed?

<details>
<summary>Hint</summary>

Ask yourself: does whoever gets it have a chance to **put in** something that lives for a shorter time?

</details>

<details>
<summary>Answer</summary>

1 and 4 can, and 2 and 3 can't.

An `Option` or a `Box` is placed right in your hands, and what's inside is yours, so there's no harm in seeing it as something that lives for a shorter time.

If number 2 were allowed, whoever got the `&mut Vec<&'short str>` could `push` a reference that soon disappears. Afterwards, the original owner would still think that everything inside is a `&'static str`, and would be using a dangling reference. It's the same for `Cell`, because with a `&`, you can put things in it.

The key isn't "what's on the outside", but "can something be written into it, and will the original owner still look at it after that".

</details>

## 3. Meters and Feet

Write it · after "`PhantomData` and `PhantomPinned`"

A space probe was once lost because two teams used different units. Please make a `Length<Unit>` where lengths in the same unit can be added, and adding different units doesn't compile. It mustn't be larger than a single `f64`.

<details>
<summary>Hint</summary>

`Meter` and `Foot` are both empty `struct`s, used only as labels. We learned about `Add` in Chapter 11, Episode 8.

</details>

<details>
<summary>Answer</summary>

```rust
use std::marker::PhantomData;
use std::ops::Add;

struct Meter;
struct Foot;

struct Length<Unit> {
    value: f64,
    unit: PhantomData<Unit>,
}

impl<Unit> Length<Unit> {
    fn new(value: f64) -> Self {
        Self { value, unit: PhantomData }
    }
}

impl<Unit> Add for Length<Unit> {
    type Output = Length<Unit>;

    fn add(self, other: Self) -> Self {
        Self::new(self.value + other.value)
    }
}

impl From<Length<Foot>> for Length<Meter> {
    fn from(length: Length<Foot>) -> Self {
        Self::new(length.value * 0.3048)
    }
}

fn main() {
    let a: Length<Meter> = Length::new(1.5);
    let b: Length<Meter> = Length::new(2.0);
    let c: Length<Foot> = Length::new(10.0);

    let sum = a + b;
    // let wrong = sum + c; // Different units, doesn't compile
    let total = sum + c.into();
    println!("{:.3} meters", total.value); // 6.548 meters
    println!("{}", size_of::<Length<Meter>>()); // 8
}
```

The units only exist at compile time, and at run time, it's just an ordinary `f64`. The conversion is written as a `From`, so to mix them, you have to say `into()` explicitly.

</details>

## 4. Nothing Was Borrowed

Fix it · after "`use` Bounds"

```rust,editable,compile_fail
fn seat_numbers(guests: &[String]) -> impl Iterator<Item = usize> {
    1..=guests.len()
}

fn main() {
    let mut guests = vec![String::from("Ming"), String::from("Hua")];
    let seats = seat_numbers(&guests);
    guests.push(String::from("Mei")); // One more at the last minute
    for n in seats {
        println!("Seat {}", n);
    }
}
```

All `seat_numbers` returns is a range of numbers. Why does the compiler say that `guests` is still borrowed?

<details>
<summary>Hint</summary>

The compiler only looks at the signature. Does the signature say "I'm not borrowing `guests`"?

</details>

<details>
<summary>Answer</summary>

```rust
fn seat_numbers(guests: &[String]) -> impl Iterator<Item = usize> + use<> {
    1..=guests.len()
}

fn main() {
    let mut guests = vec![String::from("Ming"), String::from("Hua")];
    let seats = seat_numbers(&guests);
    guests.push(String::from("Mei"));
    for n in seats {
        println!("Seat {}", n);
    }
}
```

In edition 2024, a returned `impl Trait` is treated by default as if it borrowed all the parameters. `use<>` promises that nothing is borrowed.

Note that only seats 1 and 2 are printed, because the length was worked out when `seat_numbers` was called, and guests who come later don't count.

</details>
