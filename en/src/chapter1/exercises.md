# Chapter 1 Exercises

Every exercise here is **optional**. Skipping them won't affect the rest of your reading. Each one says which episode you need to have read first, so you can come back and pick one every few episodes, or do them all after finishing the chapter.

There are five kinds:

- **Read it**: guess in your head what the program prints, then run it to check.
- **Fix it**: the program is wrong on purpose; find out why, and change it until it's right.
- **Change it**: adjust a program that already works.
- **Write it**: write a small program yourself.
- **Think about it**: no code to write, just reason it through.

If you're stuck, look at the hint before the answer. The answer is only one way to do it. It doesn't matter if yours is different, as long as you can say why you wrote it that way.

## 1. Sharing Apples

Read it · after Episode 6

17 apples are shared among 5 children. What does each of the three lines print?

```rust,editable
fn main() {
    let apples = 17;
    let children = 5;

    println!("{}", apples / children);
    println!("{}", apples % children);
    println!("{}", apples - apples / children * children);
}
```

<details>
<summary>Hint</summary>

In the third line, the multiplication and division come before the subtraction. And `apples / children` is integer division.

</details>

<details>
<summary>Answer</summary>

```text
3
2
2
```

Each child gets 3 apples, and 2 are left over. The third line is `17 - 3 * 5`: take away the apples already handed out, and naturally 2 are left. That's exactly what `%` does, without having to write all this yourself.

</details>

## 2. The Message That Can't Be Found

Fix it · after Episode 10

This program doesn't compile. Why not? How would you fix it?

```rust,editable,compile_fail
fn main() {
    let temperature = 32;

    if temperature > 30 {
        let message = "So hot";
    } else {
        let message = "Not bad";
    }

    println!("{}", message);
}
```

<details>
<summary>Hint</summary>

Inside which pair of braces is `message` created? Episode 3 said that a variable can be named first and given a value later.

</details>

<details>
<summary>Answer</summary>

Both `message`s are created inside braces and disappear when we leave them, so the `println!` outside can't find them. Move the `let` outside, and let the braces only give it a value:

```rust
fn main() {
    let temperature = 32;
    let message;

    if temperature > 30 {
        message = "So hot";
    } else {
        message = "Not bad";
    }

    println!("{}", message);
}
```

Whichever side runs, `message` is given a value exactly once, so the compiler is happy to let you use it. After Episode 19, you'll be able to write this in an even shorter way.

</details>

## 3. Museum Tickets

Read it · after Episode 12

```rust,editable
fn main() {
    let age = 70;
    let is_member = true;
    let is_weekend = false;

    if age < 6 || age >= 65 {
        println!("Free");
    } else if is_member && !is_weekend {
        println!("Half price");
    } else {
        println!("Full price");
    }
}
```

What does this program print? And what would these two people see?

- Age 30, a member, coming on a Saturday.
- Age 30, a member, coming on a Wednesday.

<details>
<summary>Hint</summary>

From top to bottom, only the first branch whose condition is true runs. The 70-year-old meets the second condition as well, but does it ever get a turn?

</details>

<details>
<summary>Answer</summary>

```text
Free
```

`age >= 65` is true, so the first branch runs, and the conditions after it aren't even looked at.

The 30-year-old member pays "Full price" on Saturday, because `!is_weekend` is `false` and the second condition fails. On Wednesday, it's "Half price".

When you read a program like this, try turning it into a sentence: "Children and seniors get in free; of the rest, members pay half on weekdays; everyone else pays full price." If you can do that, you've understood it.

</details>

## 4. Three Mysterious Lines

Read it · after Episode 14

```rust,editable
fn main() {
    let mut a = 3;
    let mut b = 8;

    a += b;
    b = a - b;
    a -= b;

    println!("{} {}", a, b);
}
```

What gets printed at the end? What do these three lines do together?

<details>
<summary>Hint</summary>

Take a piece of paper and write down what `a` and `b` are after each line.

</details>

<details>
<summary>Answer</summary>

```text
8 3
```

| After | `a` | `b` |
|---|---|---|
| The start | 3 | 8 |
| `a += b;` | 11 | 8 |
| `b = a - b;` | 11 | 3 |
| `a -= b;` | 8 | 3 |

The values of the two variables have been swapped. It's a well-known little trick. You don't normally need to write it this way, but it's great practice for following variables line by line.

</details>

## 5. What's the Average?

Fix it · after Episode 16

Ming wants the average of two exams whose scores add up to 175. The program doesn't compile, and even if it did, there would be another problem. Can you see it?

```rust,editable,compile_fail
fn main() {
    let total = 175;
    let average: f64 = total / 2;
    println!("The average is {}", average);
}
```

<details>
<summary>Hint</summary>

What type is the result of `175 / 2`? And what is its value?

</details>

<details>
<summary>Answer</summary>

`175` and `2` are both integers, so the result is an integer too, and it can't go into an `f64`. On top of that, integer division drops the fractional part, giving 87 rather than 87.5. Make the numbers floating-point from the start, and both problems are solved at once:

```rust
fn main() {
    let total = 175.0;
    let average: f64 = total / 2.0;
    println!("The average is {}", average);
}
```

</details>

## 6. Down to One `println!`

Change it · after Episode 19

The three branches print almost the same thing; only the greeting differs. Rewrite the program so that `println!` appears only once:

```rust,editable
fn main() {
    let hour = 15;

    if hour < 12 {
        println!("It's {}:00, good morning!", hour);
    } else if hour < 18 {
        println!("It's {}:00, good afternoon!", hour);
    } else {
        println!("It's {}:00, good evening!", hour);
    }
}
```

<details>
<summary>Hint</summary>

The only part that changes is "good morning", "good afternoon", or "good evening". Use an `if` expression to pick one of them first, and store it in a variable.

</details>

<details>
<summary>Answer</summary>

```rust
fn main() {
    let hour = 15;

    let greeting = if hour < 12 {
        "good morning"
    } else if hour < 18 {
        "good afternoon"
    } else {
        "good evening"
    };

    println!("It's {}:00, {}!", hour, greeting);
}
```

The program now has two steps: first **decide** what to say, then **print** it. If you ever want to change `:00` to "o'clock", there's only one place to change. Separating "deciding" from "doing" is an idea you'll use a lot when tidying up a program.

</details>

## 7. Fahrenheit to Celsius

Write it · after Episode 22

Ask the user for a temperature in Fahrenheit and print it in Celsius. The formula is: subtract 32, multiply by 5, then divide by 9. Entering `212` should give `100`.

Run this one on your own computer.

<details>
<summary>Hint</summary>

A temperature may have a fractional part, so use `parse::<f64>()`. The numbers in the formula need to be floating-point too, such as `32.0`.

</details>

<details>
<summary>Answer</summary>

```rust,no_run
fn main() {
    println!("Please enter a temperature in Fahrenheit:");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("Failed to read input");
    let fahrenheit = input.trim().parse::<f64>().expect("Not a number");

    let celsius = (fahrenheit - 32.0) * 5.0 / 9.0;
    println!("{} degrees Celsius", celsius);
}
```

You can't leave out the parentheses. Without them, `32.0 * 5.0 / 9.0` would be calculated first.

</details>

## 8. How Many Steps to Reach 1?

Read it · after Episode 24

```rust,editable
fn main() {
    let mut n = 6;
    let mut steps = 0;

    while n != 1 {
        if n % 2 == 0 {
            n /= 2;
        } else {
            n = n * 3 + 1;
        }
        steps += 1;
    }

    println!("{}", steps);
}
```

Without running it, follow the changes of `n` with pen and paper. What does it print?

<details>
<summary>Hint</summary>

If `n` is even, it's divided by 2; if it's odd, it's multiplied by 3 and 1 is added. Starting from 6: 6, 3, 10...

</details>

<details>
<summary>Answer</summary>

```text
8
```

`n` goes through 6, 3, 10, 5, 16, 8, 4, 2, and 1, which takes 8 steps.

This rule is famous and is known as the **Collatz conjecture**: whichever positive integer you start from, it seems to end up at 1, but nobody has yet managed to prove that it always does. So just from looking at the code, no one can actually promise that this `while` stops for every `n`.

</details>

## 9. The Total That Won't Add Up

Fix it · after Episode 25

This program is meant to add up 1 to 5, so it should print 15. It compiles, but it prints 5. What's wrong?

```rust,editable
fn main() {
    for i in 1..=5 {
        let mut total = 0;
        total += i;

        if i == 5 {
            println!("{}", total);
        }
    }
}
```

<details>
<summary>Hint</summary>

What is `total` at the start of each round?

</details>

<details>
<summary>Answer</summary>

`total` is created inside the loop, so it's a brand-new 0 every round, and everything added before is gone. Anything that must survive from one round to the next has to go outside the loop:

```rust
fn main() {
    let mut total = 0;
    for i in 1..=5 {
        total += i;
    }
    println!("{}", total);
}
```

We also moved the printing to after the loop, so there's no more need to check `i == 5`.

This one is a reminder that a program that compiles doesn't necessarily do what you wanted. The compiler catches mistakes with types and scopes, but not mistakes in your thinking.

</details>

## 10. A Triangle of Stars

Write it · after Episode 26

Print this pattern:

```text
*
**
***
****
*****
```

<details>
<summary>Hint</summary>

The outer loop decides which row we're on, and the inner loop decides how many stars that row gets. The inner range can use the outer loop's variable.

</details>

<details>
<summary>Answer</summary>

```rust
fn main() {
    for row in 1..=5 {
        for _star in 0..row {
            print!("*");
        }
        println!();
    }
}
```

`0..row` contains exactly `row` numbers, so the first row gets one star and the fifth gets five. The underscore in front of `_star` tells the compiler "I know I'm not using this"; Chapter 2, Episode 3 explains it.

</details>

## 11. What Is It Looking For?

Read it · after Episode 27

Which numbers does this program print? What do they have in common?

```rust,editable
fn main() {
    'outer: for n in 2..=20 {
        for d in 2..n {
            if n % d == 0 {
                continue 'outer;
            }
        }
        println!("{}", n);
    }
}
```

<details>
<summary>Hint</summary>

`n % d == 0` means "`n` is divisible by `d`". When that happens, what becomes of this `n`?

</details>

<details>
<summary>Answer</summary>

```text
2
3
5
7
11
13
17
19
```

They're all **prime numbers**: nothing divides them evenly except 1 and themselves.

For each `n`, the inner loop tries dividing it by every number from 2 to `n - 1`. As soon as one divides it evenly, `continue 'outer` gives up on this `n` and moves on to the next. The ones that make it to `println!` are those that none of the numbers could divide.

When `n` is 2, `2..2` is an empty range, so the inner loop never runs, and 2 is printed straight away.

</details>
