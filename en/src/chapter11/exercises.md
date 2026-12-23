# Chapter 11 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. The Order of Discounts

Read it · after Episode 1

```rust,editable
trait Discount {
    fn apply(&self, price: i32) -> i32;
}

struct Percent(i32);
struct Minus(i32);

impl Discount for Percent {
    fn apply(&self, price: i32) -> i32 {
        price * self.0 / 100
    }
}

impl Discount for Minus {
    fn apply(&self, price: i32) -> i32 {
        price - self.0
    }
}

fn total(price: i32, discounts: &[Box<dyn Discount>]) -> i32 {
    let mut price = price;
    for d in discounts {
        price = d.apply(price);
    }
    price
}

fn main() {
    let mut discounts: Vec<Box<dyn Discount>> =
        vec![Box::new(Percent(80)), Box::new(Minus(100))];
    println!("{}", total(1000, &discounts));

    discounts.reverse();
    println!("{}", total(1000, &discounts));
}
```

What gets printed? If you wrote it with generics instead, as `fn total<D: Discount>(price: i32, discounts: &[D]) -> i32`, could you still use it like this?

<details>
<summary>Hint</summary>

They're applied one by one. `reverse` turns the order around.

</details>

<details>
<summary>Answer</summary>

```text
700
720
```

With 80% first and then 100 off, it's 800 - 100. With 100 off first and then 80%, it's 900 × 0.8.

In the generic version, `D` can only be one type, so everything in the slice must be a `Percent`, or everything must be a `Minus`, and they can't be mixed. This is exactly when you need `dyn`.

</details>

## 2. `enum` or `dyn`?

Think about it · after Episode 1

Which is more suitable in each of these situations, an `enum` or a `dyn Trait`?

1. The four suits of playing cards.
2. A drawing library, where users should be able to add shapes they designed themselves.
3. The addition, subtraction, multiplication, and division supported by a calculator program.
4. The save feature of a game, where players can choose to save on their computer or in the cloud, and the community can write new ways of saving later on.

<details>
<summary>Hint</summary>

Who decides the kinds? Will **others** add to them later?

</details>

<details>
<summary>Answer</summary>

- Use an `enum` for 1 and 3. The kinds are fixed and entirely up to you, and `match` also checks whether you've missed any.
- Use `dyn Trait` for 2 and 4. Others can add new kinds, and you have no idea what they'll be when you write the program.

</details>

## 3. A List of Monsters

Fix it · after Episode 2

```rust,editable,compile_fail
trait Monster {
    fn new(hp: i32) -> Self;
    fn describe(&self) -> String;
}

struct Slime {
    hp: i32,
}

struct Dragon {
    hp: i32,
}

impl Monster for Slime {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("Slime with {} HP", self.hp)
    }
}

impl Monster for Dragon {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("Dragon with {} HP", self.hp)
    }
}

fn main() {
    let all: Vec<Box<dyn Monster>> =
        vec![Box::new(Slime::new(10)), Box::new(Dragon::new(500))];
    for m in &all {
        println!("{}", m.describe());
    }
}
```

Which of the two functions in the `trait` keeps it from being used with `dyn`?

<details>
<summary>Hint</summary>

Suppose you have a `dyn Monster`. Which function "requires knowing the real type" before it can be called?

</details>

<details>
<summary>Answer</summary>

It's `new`. It has no `self`, and returns `Self` directly, so there's no way to call it without knowing the real type. Just let it opt out, which only requires changing the definition of the `trait`:

```rust
trait Monster {
    fn new(hp: i32) -> Self
    where
        Self: Sized;
    fn describe(&self) -> String;
}

struct Slime {
    hp: i32,
}

struct Dragon {
    hp: i32,
}

impl Monster for Slime {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("Slime with {} HP", self.hp)
    }
}

impl Monster for Dragon {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("Dragon with {} HP", self.hp)
    }
}

fn main() {
    let all: Vec<Box<dyn Monster>> =
        vec![Box::new(Slime::new(10)), Box::new(Dragon::new(500))];
    for m in &all {
        println!("{}", m.describe());
    }
}
```

`Slime::new(10)` still works, because it's perfectly clear there that it's a `Slime`.

Another way is to take `new` out of the `trait` and put it in the separate `impl`s. If you think about it, there's no reason why all monsters have to be created in the same way.

</details>

## 4. Why the Transfer Failed

Write it · after Episode 3

Define an error type `TransferError` for a money transfer feature, with two situations:

- The account isn't found; remember which name it was.
- There isn't enough money; remember how much is missing.

It must be printable for people to read, and must have `Error`. Then make this function compile, and try it with all sorts of input:

```rust,ignore
// input is the amount typed by the user, such as "300"
fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
    let amount: i32 = input.trim().parse()?;
    if name != "Hua" {
        return Err(TransferError::NoAccount(String::from(name)).into());
    }
    if amount > balance {
        return Err(TransferError::NotEnough { short: amount - balance }.into());
    }
    Ok(balance - amount)
}
```

<details>
<summary>Hint</summary>

`Error` needs `Debug` and `Display` first. All of its own methods have default implementations.

</details>

<details>
<summary>Answer</summary>

```rust
use std::error::Error;
use std::fmt;

#[derive(Debug)]
enum TransferError {
    NoAccount(String),
    NotEnough { short: i32 },
}

impl fmt::Display for TransferError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            TransferError::NoAccount(name) => write!(f, "no account named \"{}\"", name),
            TransferError::NotEnough { short } => {
                write!(f, "not enough money, {} dollars short", short)
            }
        }
    }
}

impl Error for TransferError {}

fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
    let amount: i32 = input.trim().parse()?;
    if name != "Hua" {
        return Err(TransferError::NoAccount(String::from(name)).into());
    }
    if amount > balance {
        return Err(TransferError::NotEnough { short: amount - balance }.into());
    }
    Ok(balance - amount)
}

fn main() {
    for (name, input) in [("Hua", "300"), ("Hue", "300"), ("Hua", "9999"), ("Hua", "three")] {
        match transfer(name, 1000, input) {
            Ok(left) => println!("Success, {} dollars left", left),
            Err(e) => println!("Failed: {}", e),
        }
    }
}
```

The last one, "three", isn't a `TransferError`, but a `ParseIntError` from `parse`. Because the return type is `Box<dyn Error>`, both kinds of errors fit.

</details>

## 5. Adding Them Up

Write it · after Episode 6

Write a function `add_arrays` that adds up the corresponding positions of two arrays and returns a new array of the same length: `[1, 2, 3]` and `[10, 20, 30]` give `[11, 22, 33]`.

If the lengths are different, it must be stopped **at compile time**.

<details>
<summary>Hint</summary>

Use the same `N` for both parameters and the return type.

</details>

<details>
<summary>Answer</summary>

```rust
fn add_arrays<const N: usize>(a: [i32; N], b: [i32; N]) -> [i32; N] {
    let mut result = a;
    for i in 0..N {
        result[i] += b[i];
    }
    result
}

fn main() {
    println!("{:?}", add_arrays([1, 2, 3], [10, 20, 30])); // [11, 22, 33]
    println!("{:?}", add_arrays([5], [6])); // [11]
    // add_arrays([1, 2], [1, 2, 3]); // Different lengths, doesn't compile
}
```

If the parameters were two slices, you could only check for different lengths at run time, and you'd have to decide what to do about it: panic, return a `Result`, or only go as far as the shorter one? With `N` written into the types, this question no longer exists.

</details>

## 6. Adding Times

Write it · after Episode 8

Define `struct Time { hours: i32, minutes: i32 }`, and make it work with `+`. 1 hour and 45 minutes plus 30 minutes should give 2 hours and 15 minutes, not 1 hour and 75 minutes.

If you have energy left, add `Display` too, so that it's printed as `2:15`. And `2:05` mustn't turn into `2:5`.

<details>
<summary>Hint</summary>

Convert everything to minutes before adding, and convert it back at the end with `/` and `%`. The format for filling up with zeros is `{:02}`.

</details>

<details>
<summary>Answer</summary>

```rust
use std::fmt;
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Time {
    hours: i32,
    minutes: i32,
}

impl Add for Time {
    type Output = Time;

    fn add(self, other: Time) -> Time {
        let total = (self.hours + other.hours) * 60 + self.minutes + other.minutes;
        Time { hours: total / 60, minutes: total % 60 }
    }
}

impl fmt::Display for Time {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}:{:02}", self.hours, self.minutes)
    }
}

fn main() {
    let movie = Time { hours: 1, minutes: 45 };
    let rest = Time { hours: 0, minutes: 30 };
    println!("{}", movie + rest); // 2:15
    println!("{}", movie + Time { hours: 0, minutes: 20 }); // 2:05
}
```

`Time` has `Copy`, so `movie` can be used twice.

</details>

## 7. My Ears!

Fix it · after Episode 9

```rust,editable
fn set_volume(level: i32) -> u8 {
    level as u8
}

fn main() {
    println!("{}", set_volume(80));
    println!("{}", set_volume(300));
    println!("{}", set_volume(-1));
}
```

The volume should be between 0 and 100. What gets printed now? Please fix it so that anything above counts as 100, and negative numbers count as 0.

<details>
<summary>Hint</summary>

`as` only keeps the bits that fit. First keep the number within range with `min` and `max`, and then convert it.

</details>

<details>
<summary>Answer</summary>

Right now, it prints 80, 44, and 255. If users want to turn the sound off and press "down" once too often, they get the loudest volume.

```rust
fn set_volume(level: i32) -> u8 {
    level.clamp(0, 100) as u8
}

fn main() {
    println!("{}", set_volume(80));  // 80
    println!("{}", set_volume(300)); // 100
    println!("{}", set_volume(-1));  // 0
}
```

`clamp(0, 100)` is the same as `max(0).min(100)`, and keeps the number between the two. Once the range is limited, `as` is certain to fit, so there's no problem with using it here.

</details>

## 8. A Macro That Calls Itself

Read it · after Episode 13

```rust,editable
macro_rules! largest {
    ($x:expr) => {
        $x
    };
    ($x:expr, $($rest:expr),+) => {{
        let a = $x;
        let b = largest!($($rest),+);
        if a > b { a } else { b }
    }};
}

fn main() {
    println!("{}", largest!(3));
    println!("{}", largest!(3, 8, 5));
    println!("{}", largest!(1 + 1, 2 * 2));
}
```

What gets printed? What does `largest!(3, 8, 5)` turn into, step by step?

<details>
<summary>Hint</summary>

When there's only one, it goes to the first arm. When there are many, `$x` catches the first, and all the others are in `$rest`.

</details>

<details>
<summary>Answer</summary>

```text
3
8
4
```

After expansion, `largest!(3, 8, 5)` is roughly this:

```rust,ignore
{
    let a = 3;
    let b = {
        let a = 8;
        let b = 5; // largest!(5) is just 5
        if a > b { a } else { b }
    };
    if a > b { a } else { b }
}
```

Macros can be recursive too, with one fewer each time until only one is left. There's also a reason for storing things in `a` and `b` first: if you wrote `if $x > ... { $x }` directly, that expression would run twice.

</details>

## 9. A Guarantee with a Hole in It

Think about it · after Episode 16

```rust,editable
/// Gets the element in the middle.
fn middle(v: &[i32]) -> i32 {
    // SAFETY: the length divided by 2 is always less than the length, so it's within range
    unsafe { *v.get_unchecked(v.len() / 2) }
}

fn main() {
    println!("{}", middle(&[1, 2, 3]));
    println!("{}", middle(&[7]));
}
```

(`get_unchecked` gets an element directly, without checking the range.)

When you run it, everything is right. But there's a hole in the reason given in `// SAFETY:`. What kind of slice gets it into trouble?

<details>
<summary>Hint</summary>

Does "the length divided by 2 is always less than the length" hold for every length? Start trying from the small ones.

</details>

<details>
<summary>Answer</summary>

**An empty slice.** 0 divided by 2 is 0, which isn't less than 0. `middle(&[])` would read memory that doesn't belong to it, which is undefined behavior.

The trouble is that `middle` looks like a safe function, and anyone can pass it an empty slice without writing `unsafe`. So it's `middle` that's wrong, not whoever calls it.

The best fix is not to use `unsafe`:

```rust
fn middle(v: &[i32]) -> Option<i32> {
    v.get(v.len() / 2).copied()
}

fn main() {
    println!("{:?}", middle(&[1, 2, 3])); // Some(2)
    println!("{:?}", middle(&[])); // None
}
```

Checking the range once takes almost no time. This is how to check other people's `unsafe`: first read the `// SAFETY:`, and then try hard to find a counterexample.

</details>

## 10. A Shorter Error Type

Change it · after Episode 15

Rewrite the `TransferError` from exercise 4 with `thiserror`. Neither `transfer` nor `main` needs to change.

<details>
<summary>Hint</summary>

In `#[error("...")]`, a field without a name is written as `{0}`, and one with a name as `{name}`.

</details>

<details>
<summary>Answer</summary>

```rust
# extern crate thiserror;
#
# use std::error::Error;
#[derive(Debug, thiserror::Error)]
enum TransferError {
    #[error("no account named \"{0}\"")]
    NoAccount(String),
    #[error("not enough money, {short} dollars short")]
    NotEnough { short: i32 },
}
#
# fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
#     let amount: i32 = input.trim().parse()?;
#     if name != "Hua" {
#         return Err(TransferError::NoAccount(String::from(name)).into());
#     }
#     if amount > balance {
#         return Err(TransferError::NotEnough { short: amount - balance }.into());
#     }
#     Ok(balance - amount)
# }
#
# fn main() {
#     for (name, input) in [("Hua", "300"), ("Hue", "300"), ("Hua", "9999"), ("Hua", "three")] {
#         match transfer(name, 1000, input) {
#             Ok(left) => println!("Success, {} dollars left", left),
#             Err(e) => println!("Failed: {}", e),
#         }
#     }
# }
```

(`transfer` and `main` are hidden.)

It says `thiserror::Error` here because the file already has `use std::error::Error;`, and with just `Error`, it wouldn't be clear which one is meant.

Both `impl`s are gone, and the messages are written right above each variant, so you won't forget the message when adding a new error either.

</details>

## 11. When Is It Prepared?

Read it · after Episode 18

```rust,editable
use std::sync::LazyLock;

static MENU: LazyLock<Vec<&str>> = LazyLock::new(|| {
    println!("Preparing the menu");
    vec!["curry", "ramen"]
});

fn main() {
    println!("Opening the doors");
    let hungry = false;
    if hungry {
        println!("{}", MENU[0]);
    }
    println!("A customer has arrived");
    println!("{}", MENU[1]);
    println!("{}", MENU.len());
}
```

How many times does "Preparing the menu" appear? Where?

<details>
<summary>Hint</summary>

Being written in the program doesn't count as being used. Only really running that line does.

</details>

<details>
<summary>Answer</summary>

```text
Opening the doors
A customer has arrived
Preparing the menu
ramen
2
```

What's inside the `if` doesn't run, so it doesn't count. The first real use is `MENU[1]`, which is when it's prepared, and only once.

"Preparing the menu" appears **before** "ramen", because you need to get the value first before there's anything to print.

</details>
