# Chapter 6 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. Which Kind of Closure?

Think about it · after Episode 4

Is each of these four closures `Fn`, `FnMut`, or `FnOnce`?

```rust,ignore
let limit = 60;
let mut names = Vec::new();
let letter = String::from("love letter");

let a = |score: i32| score >= limit;
let mut b = |name: &str| names.push(String::from(name));
let c = || letter;
let d = |x: i32| x * 2;
```

<details>
<summary>Hint</summary>

Look at what the body does to the captured variables: only read them, change them, or move them out?

</details>

<details>
<summary>Answer</summary>

- `a` is `Fn`: it only reads `limit`.
- `b` is `FnMut`: it changes `names`.
- `c` is `FnOnce`: it hands `letter` over, and there's nothing left to give the second time.
- `d` is `Fn`: it captures nothing at all, and it can even be used as a function pointer.

</details>

## 2. Do It n Times

Write it · after Episode 5

Write a function `apply_n` that does an action `n` times in a row. For example, starting from 1 and doing "multiply by 2" 10 times gives 1024.

Should the parameter for the action be `impl Fn`, `impl FnMut`, or `impl FnOnce`?

<details>
<summary>Hint</summary>

It has to be called many times, so one of them can be ruled out right away.

</details>

<details>
<summary>Answer</summary>

```rust
fn apply_n(n: i32, mut f: impl FnMut(i32) -> i32, start: i32) -> i32 {
    let mut x = start;
    for _ in 0..n {
        x = f(x);
    }
    x
}

fn main() {
    println!("{}", apply_n(10, |x| x * 2, 1)); // 1024

    let mut steps = 0;
    let result = apply_n(3, |x| {
        steps += 1;
        x + 5
    }, 0);
    println!("{} {}", result, steps); // 15 3
}
```

`FnOnce` only guarantees one call, which isn't enough. `FnMut` and `Fn` both do the job, but if you choose `FnMut`, callers can also pass in closures that change something, like `steps` above.

</details>

## 3. A Borrowed Name

Fix it · after Episode 6

```rust,editable,compile_fail
fn greeter(name: String) -> impl Fn() {
    || println!("Hello, {}", name)
}

fn main() {
    let hi = greeter(String::from("Ming"));
    hi();
    hi();
}
```

Make it pass by adding just one keyword. And once you've added it, why can the closure still be called twice?

<details>
<summary>Hint</summary>

Where does `name` go after `greeter` ends?

</details>

<details>
<summary>Answer</summary>

```rust
fn greeter(name: String) -> impl Fn() {
    move || println!("Hello, {}", name)
}

fn main() {
    let hi = greeter(String::from("Ming"));
    hi();
    hi();
}
```

Without `move`, the closure only borrows `name`, but `name` is cleaned up when `greeter` ends. With `move`, `name` moves into the closure and leaves together with it.

`move` decides how variables **get in**. The closure's body only reads `name` and doesn't hand it over, so it's still an `Fn` and can be called as many times as you like.

</details>

## 4. One `match` after Another

Change it · after Episode 7

Rewrite `price_with_tax` using the methods of `Option`, so that it needs no `match`:

```rust,editable
fn find_price(name: &str) -> Option<i32> {
    match name {
        "tea" => Some(30),
        "coffee" => Some(60),
        _ => None,
    }
}

fn price_with_tax(name: Option<&str>) -> i32 {
    match name {
        Some(n) => match find_price(n) {
            Some(p) => p * 105 / 100,
            None => 0,
        },
        None => 0,
    }
}

fn main() {
    println!("{}", price_with_tax(Some("coffee"))); // 63
    println!("{}", price_with_tax(Some("juice")));  // 0
    println!("{}", price_with_tax(None));           // 0
}
```

<details>
<summary>Hint</summary>

If there's a name, try another thing that **may fail**: `and_then`. If there's a price, process it: `map`. If there's neither, give a default value.

</details>

<details>
<summary>Answer</summary>

```rust
fn find_price(name: &str) -> Option<i32> {
    match name {
        "tea" => Some(30),
        "coffee" => Some(60),
        _ => None,
    }
}

fn price_with_tax(name: Option<&str>) -> i32 {
    name.and_then(find_price)
        .map(|p| p * 105 / 100)
        .unwrap_or(0)
}

fn main() {
    println!("{}", price_with_tax(Some("coffee"))); // 63
    println!("{}", price_with_tax(Some("juice")));  // 0
    println!("{}", price_with_tax(None));           // 0
}
```

There used to be two places with `None => 0`, and now there's only one.

</details>

## 5. The Fibonacci Sequence

Write it · after Episode 13

There's a series of numbers in which each one is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8... Make a `Fibonacci` iterator, and then print the first 10.

When should it return `None`?

<details>
<summary>Hint</summary>

The `struct` has to remember two numbers. To get only the first 10, use `take`.

</details>

<details>
<summary>Answer</summary>

```rust
struct Fibonacci {
    current: u64,
    next: u64,
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<Self::Item> {
        let result = self.current;
        self.current = self.next;
        self.next += result;
        Some(result)
    }
}

fn main() {
    let fib = Fibonacci { current: 0, next: 1 };
    for n in fib.take(10) {
        println!("{}", n); // 0 1 1 2 3 5 8 13 21 34
    }
}
```

It never returns `None`. The series has no end, and it's up to whoever uses it to decide how many to take. (The numbers keep growing, though, and at around the 94th, they no longer fit in a `u64`.)

It's fine for the field `next` and the method `next` to have the same name: one has parentheses after it, and the other doesn't.

</details>

## 6. From a Loop to Methods

Change it · after Episode 14

Rewrite `cheap_items` with iterator methods, without `for` or `push`:

```rust,editable
struct Item {
    name: String,
    price: i32,
}

fn cheap_items(items: &[Item], budget: i32) -> Vec<String> {
    let mut result = Vec::new();
    for item in items {
        if item.price <= budget {
            result.push(format!("{} for {} dollars", item.name, item.price));
        }
    }
    result
}

fn main() {
    let items = vec![
        Item { name: String::from("tea"), price: 30 },
        Item { name: String::from("cake"), price: 120 },
        Item { name: String::from("cookie"), price: 45 },
    ];
    println!("{:?}", cheap_items(&items, 50));
}
```

<details>
<summary>Hint</summary>

The `if` corresponds to `filter`, the processing inside `push` corresponds to `map`, and `collect` comes at the end.

</details>

<details>
<summary>Answer</summary>

```rust
struct Item {
    name: String,
    price: i32,
}

fn cheap_items(items: &[Item], budget: i32) -> Vec<String> {
    items
        .iter()
        .filter(|item| item.price <= budget)
        .map(|item| format!("{} for {} dollars", item.name, item.price))
        .collect()
}

fn main() {
    let items = vec![
        Item { name: String::from("tea"), price: 30 },
        Item { name: String::from("cake"), price: 120 },
        Item { name: String::from("cookie"), price: 45 },
    ];
    println!("{:?}", cheap_items(&items, 50));
}
```

Both ways are fine. In the version with methods, you can see "filter, process, collect" at a glance. If there's a lot to do in each step, `for` may be clearer.

</details>

## 7. All in One Sentence

Read it · after Episode 14

```rust,editable
fn main() {
    let hours = [8, 0, 6, 9, 0, 4];

    let busy: Vec<String> = hours
        .iter()
        .enumerate()
        .filter(|(_, h)| **h > 5)
        .map(|(day, h)| format!("day {}: {}h", day + 1, h))
        .collect();
    println!("{:?}", busy);

    let longest_break = hours.iter().skip_while(|h| **h > 0).count();
    println!("{}", longest_break);
}
```

(`skip_while` keeps skipping until the condition fails for the first time. It then keeps everything after that, without checking any further.)

What gets printed? Is `longest_break` a good name?

<details>
<summary>Hint</summary>

The first part adds numbers, keeps those over 5 hours, and turns them into strings. The second part skips the 8 at the beginning, and then stops skipping.

</details>

<details>
<summary>Answer</summary>

```text
["day 1: 8h", "day 3: 6h", "day 4: 9h"]
5
```

What the second part works out is "how many days there are from the first 0 to the end", which is the length of `[0, 6, 9, 0, 4]`. It has nothing to do with "the longest break".

When you read a program, a name is only what the author says. **To know what it really does, look at the code.**

</details>

## 8. Which Comes First?

Read it · after Episode 15

```rust,editable
fn main() {
    let result: Vec<i32> = [1, 2, 3, 4]
        .into_iter()
        .map(|x| {
            println!("Squaring {}", x);
            x * x
        })
        .filter(|x| {
            println!("Checking {}", x);
            *x > 1
        })
        .take(1)
        .collect();
    println!("{:?}", result);
}
```

Which five lines are printed, in order?

<details>
<summary>Hint</summary>

`collect` asks `take` for one, `take` asks `filter`, and `filter` asks `map`. Each one goes all the way through before the next begins.

</details>

<details>
<summary>Answer</summary>

```text
Squaring 1
Checking 1
Squaring 2
Checking 4
[4]
```

The 1 didn't pass the check, so it went on to ask for the next one. The 4 passed, and `take(1)` then had as many as it needed, so 3 and 4 were never even squared.

</details>

## 9. Nothing Happens

Fix it · after Episode 15

This program compiles, but when you run it, nothing is printed at all:

```rust,editable
fn main() {
    let names = ["Ming", "Hua"];
    names.iter().map(|n| println!("Hello, {}", n));
}
```

<details>
<summary>Hint</summary>

Look at the compiler's warning. Who is asking for the results?

</details>

<details>
<summary>Answer</summary>

`map` only notes down what to do, and if nobody asks for the results, it never gets started. The purpose of `map` is to **turn** things into other things. If you just want to do something with each element, `for` is the clearest:

```rust
fn main() {
    let names = ["Ming", "Hua"];
    for n in names {
        println!("Hello, {}", n);
    }
}
```

Iterators also have a method made for exactly this, `for_each`, written `names.iter().for_each(|n| println!("Hello, {}", n));`, which really does run.

</details>
