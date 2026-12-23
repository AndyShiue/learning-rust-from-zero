# Chapter 2 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. Which `x`?

Read it · after Episode 2

```rust,editable
fn main() {
    let x = 10;
    {
        let x = x * 2;
        println!("{}", x);
    }
    let x = x + 1;
    println!("{}", x);
}
```

How many variables called `x` are there? What gets printed?

<details>
<summary>Hint</summary>

Count the `let`s. After we leave the braces, which one does `x` refer to?

</details>

<details>
<summary>Answer</summary>

```text
20
11
```

There are three. The `x` inside the braces is 20, worked out from the 10 outside, and it disappears when we leave the braces. After that, `let x = x + 1;` uses the outermost `x`, which has been 10 all along, so the result is 11.

</details>

## 2. Two Mistakes

Fix it · after Episode 8

This function is meant to calculate the area of a rectangle, but two things are wrong with it:

```rust,editable,compile_fail
fn area(width: i32, height) -> i32 {
    width * height;
}

fn main() {
    println!("{}", area(4, 5));
}
```

<details>
<summary>Hint</summary>

One mistake is in the signature, and the other is in the body. You can fix one, run it, and see what the compiler says next.

</details>

<details>
<summary>Answer</summary>

`height` has no type, and the last line has an extra semicolon, which throws the calculated area away.

```rust
fn area(width: i32, height: i32) -> i32 {
    width * height
}

fn main() {
    println!("{}", area(4, 5));
}
```

</details>

## 3. The Same Discount Again and Again

Change it · after Episode 8

Spend 300 dollars or more on an item, and you get 30 off. This program does the same calculation for three products:

```rust,editable
fn main() {
    let pens = 120 * 3;
    let pens = if pens >= 300 { pens - 30 } else { pens };

    let books = 250 * 2;
    let books = if books >= 300 { books - 30 } else { books };

    let erasers = 15 * 4;
    let erasers = if erasers >= 300 { erasers - 30 } else { erasers };

    println!("{} dollars in total", pens + books + erasers);
}
```

Put the repeated part into a function. While you're at it, think about what to do with `300` and `30`.

<details>
<summary>Hint</summary>

The only things that differ between the three calculations are the price and the count, so those are the parameters. The discount rule consists of fixed numbers, and Episode 1 taught you how to give those a name.

</details>

<details>
<summary>Answer</summary>

```rust
const DISCOUNT_FROM: i32 = 300;
const DISCOUNT: i32 = 30;

fn subtotal(price: i32, count: i32) -> i32 {
    let total = price * count;
    if total >= DISCOUNT_FROM { total - DISCOUNT } else { total }
}

fn main() {
    println!("{} dollars in total", subtotal(120, 3) + subtotal(250, 2) + subtotal(15, 4));
}
```

With the original version, changing the rule to 60 off for 500 or more means changing six places, and nobody would warn you if you missed one. Now you only change the top two lines.

</details>

## 4. The Theme Park's Rules

Read it · after Episode 9

```rust,editable
fn ticket_price(age: i32, height: i32) -> i32 {
    if height < 110 {
        return 0;
    }
    if age >= 65 {
        return 100;
    }

    if age < 18 { 150 } else { 200 }
}

fn main() {
    println!("{}", ticket_price(30, 170));
    println!("{}", ticket_price(70, 160));
    println!("{}", ticket_price(5, 100));
    println!("{}", ticket_price(12, 150));
}
```

Which four numbers are printed? Try to describe the pricing rules in one sentence.

<details>
<summary>Hint</summary>

`return` leaves the function immediately. By the time we reach the last line, the first two conditions must both have been false.

</details>

<details>
<summary>Answer</summary>

```text
200
100
0
150
```

"Anyone shorter than 110 cm gets in free; of the rest, those 65 and over pay 100, those under 18 pay 150, and everyone else pays 200."

Notice that the 5-year-old who is 100 cm tall gets in free because of their height, not their age.

</details>

## 5. Taking a Number Apart

Read it · after Episode 10

```rust,editable
fn mystery(n: u32) -> u32 {
    if n < 10 {
        n
    } else {
        n % 10 + mystery(n / 10)
    }
}

fn main() {
    println!("{}", mystery(4096));
}
```

What does it print? What would be a better name for this function?

<details>
<summary>Hint</summary>

`4096 % 10` is 6, and `4096 / 10` is 409. The remainder of a number divided by 10 is its last digit.

</details>

<details>
<summary>Answer</summary>

```text
19
```

It's `6 + 9 + 0 + 4`, all the digits added together, so `sum_of_digits` would be a better name.

Read it with the trick from Episode 10. First make sure it stops: each division by 10 removes a digit, so the number eventually drops below 10. Then assume `mystery(409)` correctly gives 13, the sum of the digits of 409. The answer for 4096 is then `6 + 13`.

</details>

## 6. The Countdown That Won't Stop

Think about it · after Episode 10

This function counts down two at a time. `countdown(6)` works fine. What about `countdown(5)`?

```rust,no_run
fn countdown(n: i32) {
    if n == 0 {
        println!("Liftoff!");
        return;
    }
    println!("{}", n);
    countdown(n - 2);
}

fn main() {
    countdown(5);
}
```

<details>
<summary>Hint</summary>

Write down `n` for each call: 5, 3, 1, and then?

</details>

<details>
<summary>Answer</summary>

`n` goes 5, 3, 1, -1, -3... It **skips over 0**, so it never stops until the memory runs out and the program crashes.

Changing the base case to `n <= 0` makes it safe. It isn't enough to write down "when to stop"; you also have to be sure that the calls **really do get there**.

</details>

## 7. How Many Passed?

Write it · after Episode 12

Given an array of scores, `[80, 45, 72, 59, 60, 91]`, work out how many people passed (60 or above) and print the result.

<details>
<summary>Hint</summary>

It has the same shape as adding up a total, except that you add 1 to a count whenever you meet a passing score.

</details>

<details>
<summary>Answer</summary>

```rust
fn main() {
    let scores = [80, 45, 72, 59, 60, 91];
    let mut passed = 0;

    for score in scores {
        if score >= 60 {
            passed += 1;
        }
    }

    println!("{} people passed", passed);
}
```

The answer is 4 people.

</details>

## 8. Numbering inside the Window

Read it · after Episode 13

```rust,editable
fn main() {
    let temps = [28, 30, 31, 29, 27];
    let part = &temps[1..4];

    println!("{:?}", part);
    println!("{}", part[0]);
    println!("{}", part[2]);
}
```

What gets printed? What happens if you add another line, `println!("{}", part[3]);`?

<details>
<summary>Hint</summary>

What's the number of the first thing you see through the window?

</details>

<details>
<summary>Answer</summary>

```text
[30, 31, 29]
30
29
```

A slice's indexes start from 0 too, and they count positions **as seen through the window**, regardless of where those values are in the original array. So `part[0]` is `temps[1]`.

`part` can only see 3 values, so `part[3]` is out of range, even though there is still something at that position in `temps`.

</details>

## 9. Counting Even Numbers

Write it · after Episode 14

Write a function `count_even` that takes a row of integers and returns how many of them are even. It should work however long the data is.

<details>
<summary>Hint</summary>

Choose a parameter type that doesn't include a length. Use `%` to check whether a number is even.

</details>

<details>
<summary>Answer</summary>

```rust
fn count_even(nums: &[i32]) -> i32 {
    let mut count = 0;
    for n in nums {
        if n % 2 == 0 {
            count += 1;
        }
    }
    count
}

fn main() {
    println!("{}", count_even(&[1, 2, 3, 4])); // 2
    println!("{}", count_even(&[7, 9]));       // 0
    println!("{}", count_even(&[2; 5]));       // 5
}
```

If the parameter were `[i32; 4]`, the second call wouldn't compile.

</details>

## 10. Where Does It Cut?

Read it · after Episode 15

```rust,editable
fn main() {
    let s = "Rust café";
    println!("{}", &s[0..4]);
    println!("{}", &s[5..8]);
}
```

What gets printed? What happens if you change the last line to `&s[5..9]`?

<details>
<summary>Hint</summary>

Unaccented letters and spaces take 1 byte each, and `é` takes 2. At which byte does `é` start?

</details>

<details>
<summary>Answer</summary>

```text
Rust
caf
```

`Rust` takes bytes 0 to 3, the space is 4, `caf` is 5 to 7, and `é` is 8 and 9. `5..9` cuts through the middle of `é`, so the program panics.

</details>
