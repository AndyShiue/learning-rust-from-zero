# Chapter 4 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

The "Fix it" exercises in this chapter are especially worth doing. Going back and forth with the compiler a few times gives you a feel for the rules faster than memorizing them.

## 1. Who Has the Keychain?

Think about it · after Episode 4

```rust,editable
fn wrap(text: String) -> String {
    format!("[{}]", text)
}

fn main() {
    let a = String::from("notice");
    let b = a;
    let c = wrap(b);
    println!("{}", c);
}
```

Who owns the text "notice", in order? When is it cleaned up?

<details>
<summary>Hint</summary>

`let b = a;` is a move, and so is passing `b` into the function. `format!` creates a new `String`.

</details>

<details>
<summary>Answer</summary>

First `a`, then `b`, then `text` inside `wrap`. When `wrap` ends, `text` goes out of scope and "notice" is cleaned up.

What `c` owns is "[notice]", newly made by `format!`. That's a different safe, and it isn't cleaned up until `main` ends.

</details>

## 2. A `Copy` That Can't Be Added

Fix it · after Episode 7

```rust,editable,compile_fail
#[derive(Debug, Clone, Copy)]
struct Book {
    title: String,
    pages: i32,
}

fn main() {
    let a = Book { title: String::from("Rust for Beginners"), pages: 300 };
    let b = a;
    println!("{:?} {:?}", a, b);
}
```

Why doesn't this compile? Fix it so that both `a` and `b` can still be used.

<details>
<summary>Hint</summary>

Which field isn't `Copy`? If something can't be copied automatically, how do you copy it explicitly?

</details>

<details>
<summary>Answer</summary>

`title` is a `String`. It manages data on the heap and can't simply be copied, so `Book` can't be `Copy` either. Remove `Copy` and use `.clone()` instead:

```rust
#[derive(Debug, Clone)]
struct Book {
    title: String,
    pages: i32,
}

fn main() {
    let a = Book { title: String::from("Rust for Beginners"), pages: 300 };
    let b = a.clone();
    println!("{:?} {:?}", a, b);
}
```

</details>

## 3. Printing It Twice

Fix it · after Episode 8

```rust,editable,compile_fail
fn print_title(title: String) {
    println!("== {} ==", title);
}

fn main() {
    let title = String::from("Shopping List");
    print_title(title);
    print_title(title);
}
```

There are two ways to fix this. Which one is better?

<details>
<summary>Hint</summary>

One makes an extra copy; the other borrows.

</details>

<details>
<summary>Answer</summary>

The first way: write `print_title(title.clone())` for the first call. It works, but it copies the text just to print a title.

The second way: have the function borrow. It only needs to look, not to own:

```rust
fn print_title(title: &String) {
    println!("== {} ==", title);
}

fn main() {
    let title = String::from("Shopping List");
    print_title(&title);
    print_title(&title);
}
```

The second is better. The root of the problem is the function's signature, which asks for ownership it doesn't need. After Episode 12, you'll also want to change the parameter to `&str`.

</details>

## 4. Two Variables, One Number?

Read it · after Episode 9

```rust,editable
fn add_one(mut n: i32) {
    n += 1;
    println!("{}", n);
}

fn really_add_one(n: &mut i32) {
    *n += 1;
}

fn main() {
    let mut x = 5;
    let y = x;

    add_one(x);
    println!("{}", x);

    really_add_one(&mut x);
    println!("{} {}", x, y);
}
```

Which three lines are printed?

<details>
<summary>Hint</summary>

`i32` is `Copy`. Does `add_one` receive the original `x`, or a copy of it?

</details>

<details>
<summary>Answer</summary>

```text
6
5
6 5
```

`add_one(x)` receives a copied 5 and changes its own copy, so the `x` outside isn't affected. `really_add_one` receives a mutable reference and follows it to change the real `x`.

`y` got its own copy of 5 at the very beginning, so whatever happens to `x` afterwards has nothing to do with it.

</details>

## 5. Someone Is Still Looking

Fix it · after Episode 10

```rust,editable,compile_fail
fn main() {
    let mut note = String::from("Meeting tomorrow");
    let old = &note;

    note.push_str(", bring your laptop");

    println!("It was: {}", old);
    println!("Now it is: {}", note);
}
```

Can you fix it just by **moving one line**? And what if you really need to print the original contents after the change?

<details>
<summary>Hint</summary>

A borrow lasts until its last use. Which line is the last use of `old`?

</details>

<details>
<summary>Answer</summary>

Move the line that prints `old` to before the change, so that the borrow ends earlier:

```rust
fn main() {
    let mut note = String::from("Meeting tomorrow");
    let old = &note;
    println!("It was: {}", old);

    note.push_str(", bring your laptop");
    println!("Now it is: {}", note);
}
```

If you need the original contents after the change, a reference can't help, because it always looks at the same text. This time you really do need two copies, so use `let old = note.clone();`.

Once you're clear on whether you need to "take a look" or "keep a copy", you'll know whether to borrow or to clone.

</details>

## 6. A Bank Account

Think about it · after Episode 11

`Account` has four methods. Should each one take `&self`, `&mut self`, or `self`?

1. `balance`: check how much money there is.
2. `deposit`: put some money in.
3. `close`: close the account and take out all the remaining money, after which the account no longer exists.
4. `has_more_than`: compare with another account to see which has more money.

<details>
<summary>Hint</summary>

Ask the questions from Episode 11 in order. Does it only read? Does it make changes? Is there any point in keeping the account afterwards? For the fourth method, think about how to pass in the "other account" as well.

</details>

<details>
<summary>Answer</summary>

```rust
struct Account {
    money: i32,
}

impl Account {
    fn balance(&self) -> i32 {
        self.money
    }

    fn deposit(&mut self, amount: i32) {
        self.money += amount;
    }

    fn close(self) -> i32 {
        self.money
    }

    fn has_more_than(&self, other: &Account) -> bool {
        self.money > other.money
    }
}

fn main() {
    let mut a = Account { money: 100 };
    let b = Account { money: 250 };

    a.deposit(200);
    println!("{}", a.balance());         // 300
    println!("{}", a.has_more_than(&b)); // true
    println!("{}", a.close());           // 300
    println!("{}", b.balance());         // 250
}
```

`balance` and `close` have exactly the same body: both hand back `self.money`. The only difference is the signature. `close` takes the whole account, so calling `a.deposit(50)` after closing it doesn't even compile. **The rule that you can't put money into a closed account is guaranteed by the types**, so there's no need to check it in every method.

</details>

## 7. Signatures Only

Read it · after Episode 14

Look at these four signatures without seeing the bodies, and say how each function will treat your data:

```rust,ignore
fn total(prices: &[i32]) -> i32
fn sort(names: &mut Vec<String>)
fn into_message(words: Vec<String>) -> String
fn contains(names: &[String], target: &str) -> bool
```

Which one leaves your original variable unusable after the call?

<details>
<summary>Hint</summary>

`&` borrows to look, `&mut` borrows to change, and neither means taking the value away.

</details>

<details>
<summary>Answer</summary>

- `total` reads a row of integers and gives you an integer. Your data doesn't change.
- `sort` will change your `Vec` and has nothing to return. You can guess from the name that it puts things in order.
- `into_message` **takes away** the whole `Vec` and makes a `String` out of it. The original variable can't be used after the call.
- `contains` reads a row of names and a piece of text, and answers whether the text is there.

Only `into_message` uses up your data. The name is a Rust convention too: a function starting with `into` usually takes the original value and gives you something else in return.

</details>

## 8. A To-do List

Write it · after Episode 14

Write a `TodoList` that keeps its items in a `Vec<String>` and offers:

- `new`: creates an empty list.
- `add`: adds an item, taking a `&str`.
- `print`: prints every item, numbered from 1.

Decide whether each method should take `&self` or `&mut self` before you start writing.

<details>
<summary>Hint</summary>

A `&str` must be turned into a `String` before you can store it; use `String::from(...)`. The length of a `Vec` is a `usize`, so for numbering, you can use a variable that you increase by 1 yourself.

</details>

<details>
<summary>Answer</summary>

```rust
struct TodoList {
    items: Vec<String>,
}

impl TodoList {
    fn new() -> Self {
        Self { items: Vec::new() }
    }

    fn add(&mut self, item: &str) {
        self.items.push(String::from(item));
    }

    fn print(&self) {
        let mut number = 1;
        for item in &self.items {
            println!("{}. {}", number, item);
            number += 1;
        }
    }
}

fn main() {
    let mut list = TodoList::new();
    list.add("Buy milk");
    list.add("Read Chapter 5");
    list.print();
}
```

`print` iterates over `&self.items`. Without the `&`, it would be trying to take the whole `Vec` out of a borrowed list, and the compiler won't agree to that.

`add` takes a `&str` and stores a `String`: the caller only needs to lend it a piece of text, and the list owns the copy that it keeps.

</details>

## 9. Throwing Things out While Looking

Fix it · after Episode 14

This program tries to remove failing scores from a list. Rust won't let it compile. Why not? Find another way to do it.

```rust,editable,compile_fail
fn main() {
    let mut scores = vec![80, 45, 72, 59];

    let mut i = 0;
    for score in &scores {
        if *score < 60 {
            scores.remove(i);
        }
        i += 1;
    }

    println!("{:?}", scores);
}
```

(`remove(i)` takes out the element at index `i`, and the elements after it move forward to fill the gap.)

<details>
<summary>Hint</summary>

Rather than deleting from the original list, put **the ones you want to keep** into a new list.

</details>

<details>
<summary>Answer</summary>

The `for` is borrowing `scores`, so it can't be changed at the same time. And even if it could, removing an element moves all the later ones forward, so `i` would no longer refer to the element you meant.

```rust
fn main() {
    let scores = vec![80, 45, 72, 59];
    let mut passed = Vec::new();

    for score in &scores {
        if *score >= 60 {
            passed.push(*score);
        }
    }

    println!("{:?}", passed); // [80, 72]
}
```

Chapter 6 teaches a shorter way to write this, but the idea is the same: instead of changing the original data, produce new data from it.

</details>
