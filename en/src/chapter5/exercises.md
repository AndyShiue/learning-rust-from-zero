# Chapter 5 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

Several exercises in this chapter only need reading, not writing. If you can understand a signature, you've already learned the most important thing in this chapter.

## 1. Which Lines Compile?

Think about it · after Episode 2

```rust,ignore
struct Pair<T> {
    first: T,
    second: T,
}

let a = Pair { first: 1, second: 2 };
let b = Pair { first: 1, second: "two" };
let c = Pair { first: "one", second: "two" };
let d: Pair<i32> = Pair { first: "one", second: "two" };
```

If you really want a combination like `b`, how should `Pair` be changed?

<details>
<summary>Hint</summary>

The same `T` can only be one type.

</details>

<details>
<summary>Answer</summary>

`a` and `c` compile. Their types are `Pair<i32>` and `Pair<&str>`.

`b` doesn't, because `T` can't be both `i32` and `&str`. Nor does `d`: the right side of the equals sign is a `Pair<&str>`, a different type from the annotated `Pair<i32>`.

To let the two sides have different types, use two parameters:

```rust
struct Pair<A, B> {
    first: A,
    second: B,
}

fn main() {
    let b = Pair { first: 1, second: "two" };
    println!("{} {}", b.first, b.second);
}
```

`a` and `c` still work after the change, since it's fine for `A` and `B` to happen to be the same.

</details>

## 2. Don't Panic

Change it · after Episode 9

This function panics when there isn't enough data. Change it to return an `Option<i32>`, and let the caller decide what to do:

```rust,editable
fn sum_of_ends(nums: &[i32]) -> i32 {
    nums[0] + nums[nums.len() - 1]
}

fn main() {
    println!("{}", sum_of_ends(&[3, 1, 4]));
}
```

<details>
<summary>Hint</summary>

Which input causes trouble? You can separate that case with a slice pattern. Remember the case with only one element, too.

</details>

<details>
<summary>Answer</summary>

```rust
fn sum_of_ends(nums: &[i32]) -> Option<i32> {
    match nums {
        [] => None,
        [only] => Some(only + only),
        [first, .., last] => Some(first + last),
    }
}

fn main() {
    println!("{:?}", sum_of_ends(&[3, 1, 4])); // Some(7)
    println!("{:?}", sum_of_ends(&[5]));       // Some(10)
    println!("{:?}", sum_of_ends(&[]));        // None
}
```

When the original version meets an empty slice, the `nums[0]` at the start already panics, because there isn't even a first element. Without that half, the `nums.len() - 1` after it would still go wrong, because a `usize` can't be negative.

Once you've learned `?`, you can write it even shorter: `Some(nums.first()? + nums.last()?)`.

</details>

## 3. Tidying Up with `?`

Change it · after Episode 11

In `average`, only the last line matters, and the rest is handling errors. Rewrite it with `?`:

```rust,editable
fn check(score: i32) -> Result<i32, String> {
    if score >= 0 && score <= 100 {
        Ok(score)
    } else {
        Err(format!("unreasonable score: {}", score))
    }
}

fn average(a: i32, b: i32) -> Result<i32, String> {
    let a = match check(a) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    let b = match check(b) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    Ok((a + b) / 2)
}

fn main() {
    println!("{:?}", average(80, 90));
    println!("{:?}", average(80, 900));
    println!("{:?}", average(-1, 900));
}
```

In the last line, both scores are unreasonable. Which error will you see?

<details>
<summary>Hint</summary>

The whole `match` is just one `?`.

</details>

<details>
<summary>Answer</summary>

```rust
fn check(score: i32) -> Result<i32, String> {
    if score >= 0 && score <= 100 {
        Ok(score)
    } else {
        Err(format!("unreasonable score: {}", score))
    }
}

fn average(a: i32, b: i32) -> Result<i32, String> {
    Ok((check(a)? + check(b)?) / 2)
}

fn main() {
    println!("{:?}", average(80, 90));
    println!("{:?}", average(80, 900));
    println!("{:?}", average(-1, 900));
}
```

The last line shows the error for `-1`. The first `?` has already left the function, so `check(b)` never runs.

</details>

## 4. Just Know These Two Things

Write it · after Episode 12

Design a `trait Shape`: whoever implements it only has to provide `name` and `area`, and automatically gets `describe`, which returns a string like "The area of the square is 9". Implement it for `Square(f64)` and `Rectangle`.

<details>
<summary>Hint</summary>

`describe` needs braces (a default implementation), and inside, it calls `self.name()` and `self.area()`.

</details>

<details>
<summary>Answer</summary>

```rust
trait Shape {
    fn name(&self) -> String;
    fn area(&self) -> f64;

    fn describe(&self) -> String {
        format!("The area of the {} is {}", self.name(), self.area())
    }
}

struct Square(f64);

struct Rectangle {
    width: f64,
    height: f64,
}

impl Shape for Square {
    fn name(&self) -> String {
        String::from("square")
    }
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Shape for Rectangle {
    fn name(&self) -> String {
        String::from("rectangle")
    }
    fn area(&self) -> f64 {
        self.width * self.height
    }
}

fn main() {
    println!("{}", Square(3.0).describe());
    println!("{}", Rectangle { width: 2.0, height: 5.0 }.describe());
}
```

When you add a triangle later, you won't have to write a single word of `describe`.

</details>

## 5. What Time Is It?

Write it · after Episode 15

Implement `Display` for the `Time` below, so that it prints as `14:30`. Careful: five past nine should print as `9:05`, not `9:5`.

```rust,ignore
struct Time {
    hour: i32,
    minute: i32,
}
```

<details>
<summary>Hint</summary>

When the minutes are less than 10, you need to write an extra 0. `write!` returns a `fmt::Result`, so each side of the `if` can have one, both without semicolons.

</details>

<details>
<summary>Answer</summary>

```rust
use std::fmt;

struct Time {
    hour: i32,
    minute: i32,
}

impl fmt::Display for Time {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        if self.minute < 10 {
            write!(f, "{}:0{}", self.hour, self.minute)
        } else {
            write!(f, "{}:{}", self.hour, self.minute)
        }
    }
}

fn main() {
    println!("{}", Time { hour: 14, minute: 30 });
    println!("{}", Time { hour: 9, minute: 5 });
}
```

The `{:02}` from "Format Strings in Depth" in Appendix I adds the 0 automatically, and then a single line is enough.

</details>

## 6. Errors That Don't Match

Fix it · after Episode 19

The line with `?` doesn't compile. Make it work without touching the body of `parse_price`:

```rust,editable,compile_fail
#[derive(Debug)]
enum ShopError {
    BadNumber,
    TooCheap,
}

fn parse_price(text: &str) -> Result<i32, ShopError> {
    let price = text.parse::<i32>()?;
    if price < 10 {
        return Err(ShopError::TooCheap);
    }
    Ok(price)
}

fn main() {
    println!("{:?}", parse_price("30"));
    println!("{:?}", parse_price("5"));
    println!("{:?}", parse_price("free"));
}
```

<details>
<summary>Hint</summary>

When `parse::<i32>()` fails, it gives you a `std::num::ParseIntError`. `?` doesn't know how to turn that into a `ShopError`, so you have to teach it.

</details>

<details>
<summary>Answer</summary>

Implement `From` for `ShopError`:

```rust
#[derive(Debug)]
enum ShopError {
    BadNumber,
    TooCheap,
}

impl From<std::num::ParseIntError> for ShopError {
    fn from(_: std::num::ParseIntError) -> Self {
        ShopError::BadNumber
    }
}

fn parse_price(text: &str) -> Result<i32, ShopError> {
    let price = text.parse::<i32>()?;
    if price < 10 {
        return Err(ShopError::TooCheap);
    }
    Ok(price)
}

fn main() {
    println!("{:?}", parse_price("30"));
    println!("{:?}", parse_price("5"));
    println!("{:?}", parse_price("free"));
}
```

The conversion is written only once, and every `?` in the whole program can use it.

</details>

## 7. One Answer or Many?

Think about it · after Episode 20

When designing these three `trait`s, would you use a type parameter or an associated type?

1. "Playlist": gives you the next thing each time. A music list gives songs, and a video list gives videos.
2. "Can be sent to": a parcel can be sent to a home or to a store, and the two involve different procedures.
3. "Can be opened": opening a box gives you what's inside, and opening an envelope gives you a letter.

<details>
<summary>Hint</summary>

For **one particular type**, are there many reasonable answers, or just one?

</details>

<details>
<summary>Answer</summary>

1. An associated type, such as `type Item;`. A music list always gives songs, so there's only one answer.
2. A type parameter, such as `trait SendTo<Place>`. The same kind of parcel can implement both `SendTo<Home>` and `SendTo<Store>`.
3. An associated type, such as `type Content;`. When you open an envelope, what you get is always a letter.

In the standard library, the first is exactly `Iterator`, and the second is much like `From<T>`.

</details>

## 8. Picking the Bigger One

Fix it · after Episode 22

```rust,editable,compile_fail
#[derive(Debug)]
struct Player {
    level: i32,
    name: String,
}

fn bigger<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", bigger(3, 7));

    let a = Player { level: 5, name: String::from("Ming") };
    let b = Player { level: 9, name: String::from("Hua") };
    println!("{:?}", bigger(a, b));
}
```

There are two places to change.

<details>
<summary>Hint</summary>

`bigger` uses `>`, but it doesn't require `T` to be comparable. Once it does, `Player` has to qualify as well.

</details>

<details>
<summary>Answer</summary>

```rust
#[derive(Debug, PartialEq, PartialOrd)]
struct Player {
    level: i32,
    name: String,
}

fn bigger<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", bigger(3, 7));

    let a = Player { level: 5, name: String::from("Ming") };
    let b = Player { level: 9, name: String::from("Hua") };
    println!("{:?}", bigger(a, b));
}
```

`level` is the first field, so levels are compared first, and names only if the levels are equal. If you swapped the two fields, names would be compared first, and the result could be completely different.

</details>

## 9. A Signature That Says Too Much

Fix it · after Episode 23

There's nothing wrong with the function's body, and `main` isn't doing anything dangerous, but this doesn't compile. Make it pass by changing only the **signature** of `label`:

```rust,editable,compile_fail
fn label<'a>(text: &'a str, note: &'a str) -> &'a str {
    println!("Note: {}", note);
    text
}

fn main() {
    let title = String::from("Chapter One");
    let result;
    {
        let note = String::from("first draft");
        result = label(&title, &note);
    }
    println!("{}", result);
}
```

<details>
<summary>Hint</summary>

This signature says "the returned reference may come from `text` or `note`". Is that true?

</details>

<details>
<summary>Answer</summary>

```rust
fn label<'a>(text: &'a str, note: &str) -> &'a str {
    println!("Note: {}", note);
    text
}

fn main() {
    let title = String::from("Chapter One");
    let result;
    {
        let note = String::from("first draft");
        result = label(&title, &note);
    }
    println!("{}", result);
}
```

The return value is never `note`, so `note` shouldn't be marked with `'a`. The signature described a relationship that doesn't exist, and the compiler had no choice but to believe it, so it stopped a perfectly good program.

When you see a lifetime error, besides checking whether the data lives long enough, you can also ask: **is the signature telling the truth?**

</details>

## 10. The Order of Turning Off the Lights

Read it · after Episode 27

```rust,editable
struct Lamp(&'static str);

impl Drop for Lamp {
    fn drop(&mut self) {
        println!("Turning off the {} light", self.0);
    }
}

fn main() {
    let _hall = Lamp("hallway");
    let desk = Lamp("desk");
    {
        let _bed = Lamp("bedside");
        println!("Reading before bed");
    }
    drop(desk);
    let _door = Lamp("porch");
    println!("Going out");
}
```

Which six lines are printed, in order?

<details>
<summary>Hint</summary>

Leaving the braces cleans up what's inside them; `drop(...)` cleans up immediately; the rest are cleaned up at the end of `main`, starting with the one created last.

</details>

<details>
<summary>Answer</summary>

```text
Reading before bed
Turning off the bedside light
Turning off the desk light
Going out
Turning off the porch light
Turning off the hallway light
```

</details>

## 11. A Shared Blackboard

Read it · after Episode 32

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let board = Rc::new(RefCell::new(vec!["first note"]));
    let ming = Rc::clone(&board);
    println!("{}", Rc::strong_count(&board));

    ming.borrow_mut().push("second note");
    println!("{}", board.borrow().len());

    drop(ming);
    println!("{}", Rc::strong_count(&board));
    println!("{:?}", board.borrow());
}
```

What gets printed? After `drop(ming)`, is the note Ming wrote still there?

<details>
<summary>Hint</summary>

`ming` and `board` are two keys to the same blackboard.

</details>

<details>
<summary>Answer</summary>

```text
2
2
1
["first note", "second note"]
```

It's still there. `drop(ming)` only takes away one key and doesn't affect what's on the blackboard, which isn't cleaned up until the last key disappears.

</details>

## 12. Reading Signatures

Think about it · after Episode 33

Without seeing the bodies, just from the signatures, say roughly what each function does and what it promises to its caller:

```rust,ignore
fn largest<T: Ord + Clone>(items: &[T]) -> Option<T>
fn pick<'a>(lines: &[&'a str], n: usize) -> Option<&'a str>
fn clean(name: &str) -> Cow<'_, str>
fn save(note: impl Into<String>) -> Result<(), SaveError>
fn announce(items: &[impl Display])
```

<details>
<summary>Hint</summary>

Look at one part at a time. What does it take? Does it borrow it or take it away? What does it require of the type? What does it return, and might there be nothing, or might it fail?

</details>

<details>
<summary>Answer</summary>

- `largest`: finds the largest in a row of things, and only requires that they can be put in order and cloned. What you get is **a separate copy**, and there may be none (if the list is empty).
- `pick`: picks out line `n`, which may not exist. The string returned is borrowed from **the original strings** and has nothing to do with the slice `lines`, so you can still use the result even after the `Vec` that held them is gone.
- `clean`: tidies up a name. If it's already clean, it's simply lent back to you, and a new string is only produced when a change is needed.
- `save`: accepts anything that can be turned into a `String`, and **takes it away**. What it does may fail, and on success there's nothing to give you.
- `announce`: takes a row of things that "can be shown to people" and returns nothing. It looks like it's going to print them.

You may have noticed how much you can learn from signatures alone. When you read an unfamiliar program, going through the signature of every function first is often enough to grasp its structure.

</details>
