# Appendix I Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. Who Gets Asked?

Read it · after "Short-circuiting of `&&` and `||`"

```rust,editable
fn ask(name: &str, answer: bool) -> bool {
    println!("Asking {}", name);
    answer
}

fn main() {
    let result = ask("A", true) && ask("B", false) && ask("C", true) || ask("D", true);
    println!("{}", result);
}
```

Who doesn't get asked?

<details>
<summary>Hint</summary>

`&&` comes before `||`, so the first three form a group.

</details>

<details>
<summary>Answer</summary>

```text
Asking A
Asking B
Asking D
true
```

C doesn't get asked. Once B answers `false`, the first group is sure to be `false`, so there's no need to ask C. But the left side of `||` is `false`, so D still has to be asked.

</details>

## 2. A Receipt

Change it · after "Format Strings in Depth"

The numbers on this receipt are all over the place:

```rust,editable
fn main() {
    let items = [("tea", 30.0), ("cake", 120.0), ("cookie", 45.5)];
    for (name, price) in items {
        println!("{} {}", name, price);
    }
}
```

Change it to look like this, with the name on the left in 8 columns, and the price on the right in 8 columns, always with two decimal places.

```ignore
tea        30.00
cake      120.00
cookie     45.50
```

<details>
<summary>Hint</summary>

The width and the decimal places can be written together, as in `{:>8.2}`.

</details>

<details>
<summary>Answer</summary>

```rust
fn main() {
    let items = [("tea", 30.0), ("cake", 120.0), ("cookie", 45.5)];
    for (name, price) in items {
        println!("{:<8}{:>8.2}", name, price);
    }
}
```

You can also write the variable names inside: `{name:<8}{price:>8.2}`.

</details>

## 3. Which Ones Are Still There?

Think about it · after "`struct` Update Syntax"

```rust,ignore
struct Profile {
    name: String,
    city: String,
    age: i32,
}

let a = Profile { name: String::from("Ming"), city: String::from("Taipei"), age: 20 };
let b = Profile { name: String::from("Hua"), ..a };
```

After this, which of `a.name`, `a.city`, and `a.age` can still be used?

<details>
<summary>Hint</summary>

`..a` only takes the fields that **aren't written out**.

</details>

<details>
<summary>Answer</summary>

`a.name` and `a.age` can be used, but `a.city` can't.

`b` provided its own name, so it didn't take `a.name`. `age` is `Copy`, so it was only copied. `city` is a `String` and was moved away.

`a` is no longer complete, so you can't use the whole of `a` anymore either.

</details>

## 4. Which One Should You Use?

Think about it · after "`panic!` / `todo!` / `unimplemented!` / `unreachable!`"

In each of these situations, would you use `Result`, `panic!`, `todo!`, or `unreachable!`?

1. The user enters a date in the wrong format.
2. You've decided on a function's signature, and will write the body tomorrow.
3. The remaining arm after `match n % 2` has handled 0 and 1 (where `n` is a `u32`).
4. Another programmer calls your function and passes in a 0, which the documentation says isn't allowed.

<details>
<summary>Hint</summary>

Who caused it? Is it reasonable? Is there any point in carrying on?

</details>

<details>
<summary>Answer</summary>

1. `Result`. It's perfectly normal for users to make typos, and they should be allowed to try again.
2. `todo!`.
3. `unreachable!`. The remainder of dividing by 2 can only be 0 or 1.
4. `panic!`, clearly explained in the message and in the `# Panics` section. The program was written incorrectly, and the sooner that's discovered, the better.

You could also design the fourth one differently: choose a parameter type that can't hold a 0 at all, such as the standard library's `NonZeroU32`. Then the mistake can't even happen.

</details>

## 5. Flattening Three Levels of `if`

Change it · after "`let` Chains"

```rust,editable
struct User {
    email: Option<String>,
    is_active: bool,
}

fn notify(user: Option<&User>) {
    if let Some(user) = user {
        if user.is_active {
            if let Some(email) = &user.email {
                println!("Sending mail to {}", email);
            }
        }
    }
}

fn main() {
    let user = User { email: Some(String::from("ming@example.com")), is_active: true };
    notify(Some(&user));
    notify(None);
}
```

<details>
<summary>Hint</summary>

Join the three conditions with `&&`, keeping their order.

</details>

<details>
<summary>Answer</summary>

```rust
struct User {
    email: Option<String>,
    is_active: bool,
}

fn notify(user: Option<&User>) {
    if let Some(user) = user
        && user.is_active
        && let Some(email) = &user.email
    {
        println!("Sending mail to {}", email);
    }
}

fn main() {
    let user = User { email: Some(String::from("ming@example.com")), is_active: true };
    notify(Some(&user));
    notify(None);
}
```

</details>

## 6. Who Owns Whom?

Think about it · after "`Rc` Cycles and `Weak`"

In each of these pairs, both sides want to be able to find each other. Which direction should use `Rc`, and which should use `Weak`?

1. A playlist and the songs in it.
2. A window and the buttons on it.
3. A manager and the people on their team.

<details>
<summary>Hint</summary>

When A disappears, should B disappear with it?

</details>

<details>
<summary>Answer</summary>

1. The list points to the songs with `Rc`, and the songs point back with `Weak`. When a list is deleted, songs that no other list uses can be cleaned up too.
2. The window points to the buttons with `Rc`, and the buttons point back with `Weak`. Once the window is closed, the buttons are meaningless.
3. Neither side should own the other! When the manager leaves, the team doesn't disappear, and the same is true the other way around. It's better to have a "company" own everyone with `Rc`, and to use `Weak` between people.

The point of the third pair is that when you can't tell who should own whom, it often means that **the real owner is still missing**.

</details>
