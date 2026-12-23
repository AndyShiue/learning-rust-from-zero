# Chapter 7 Exercises

Every exercise here is optional. The five kinds are explained at the start of the [Chapter 1 exercises](../chapter1/exercises.md).

## 1. The Kitchen You Can't Get Into

Fix it · after Episode 2

```rust,editable,compile_fail
mod restaurant {
    mod kitchen {
        fn cook(dish: &str) -> String {
            format!("piping hot {}", dish)
        }
    }
}

fn main() {
    println!("{}", restaurant::kitchen::cook("noodles"));
}
```

How many `pub`s do you need to add, and where?

<details>
<summary>Hint</summary>

Starting from `main`, every level you walk into has to be public. `restaurant` is at the same level as `main`; does it need one itself?

</details>

<details>
<summary>Answer</summary>

Two, in front of `kitchen` and `cook`:

```rust
mod restaurant {
    pub mod kitchen {
        pub fn cook(dish: &str) -> String {
            format!("piping hot {}", dish)
        }
    }
}

fn main() {
    println!("{}", restaurant::kitchen::cook("noodles"));
}
```

`restaurant` and `main` are both "insiders", so no `pub` is needed there.

</details>

## 2. Where Do the Files Go?

Think about it · after Episode 3

A game project's `main.rs` uses these modules:

```ignore
player
world
world::map
world::weather
```

Which files are needed? And in which file should each `mod ...;` be written?

<details>
<summary>Hint</summary>

Each file is declared only once, by the level above it.

</details>

<details>
<summary>Answer</summary>

```ignore
src/
|-- main.rs         mod player; mod world;
|-- player.rs
|-- world.rs        pub mod map; pub mod weather;
+-- world/
    |-- map.rs
    +-- weather.rs
```

`main.rs` doesn't mention `map`; that's `world`'s own business.

Whether `map` and `weather` need `pub` depends on whether `main.rs` has to use them directly. If only `world` itself uses them, leave it out.

</details>

## 3. Impossible Temperatures

Change it · after Episode 4

An absolute temperature can't be below 0, but this type can't stop it:

```rust,editable
mod physics {
    pub struct Kelvin {
        pub value: f64,
    }
}

fn main() {
    let t = physics::Kelvin { value: -100.0 }; // Shouldn't exist
    println!("{}", t.value);
}
```

Rewrite the `physics` module so that the outside has **no way** to make a `Kelvin` below 0.

<details>
<summary>Hint</summary>

If the field is private, the outside can only create one through `new`. When `new` gets an unreasonable number, it can return `None`. Don't forget that the outside still needs to read the number.

</details>

<details>
<summary>Answer</summary>

```rust
mod physics {
    pub struct Kelvin {
        value: f64,
    }

    impl Kelvin {
        pub fn new(value: f64) -> Option<Self> {
            if value >= 0.0 {
                Some(Self { value })
            } else {
                None
            }
        }

        pub fn value(&self) -> f64 {
            self.value
        }
    }
}

fn main() {
    if let Some(t) = physics::Kelvin::new(300.0) {
        println!("{}", t.value());
    }
    println!("{}", physics::Kelvin::new(-100.0).is_none()); // true
}
```

Now, whenever you have a `Kelvin` in your hands, you can be sure that it's reasonable, and no function after that needs to check again. This is an important technique when designing a library: **check once at the entrance, and there's nothing to worry about inside**.

</details>

## 4. But the Method Is Right There

Fix it · after Episode 5

```rust,editable,compile_fail
mod text {
    pub trait Shout {
        fn shout(&self) -> String;
    }

    impl Shout for str {
        fn shout(&self) -> String {
            format!("{}!!!", self)
        }
    }
}

fn main() {
    println!("{}", "dinner's ready".shout());
}
```

Both the `trait` and its implementation are public. Why does it say that it can't find `shout`?

<details>
<summary>Hint</summary>

When a method belongs to a `trait`, there's something you must do before using it.

</details>

<details>
<summary>Answer</summary>

You need to bring the `trait` into scope first:

```rust
mod text {
    pub trait Shout {
        fn shout(&self) -> String;
    }

    impl Shout for str {
        fn shout(&self) -> String {
            format!("{}!!!", self)
        }
    }
}

use text::Shout;

fn main() {
    println!("{}", "dinner's ready".shout());
}
```

</details>

## 5. Catching a Mistake with Tests

Write it · after Episode 6

The rule for leap years is that a year divisible by 4 is a leap year, except that one divisible by 100 isn't, except that one divisible by 400 is.

This function leaves out part of the rule. **Don't fix it yet.** Write a few tests first, and let them find the mistake:

```rust,noplayground
pub fn is_leap_year(year: u32) -> bool {
    year % 4 == 0 && year % 100 != 0
}
#
# fn main() {}
```

<details>
<summary>Hint</summary>

You need at least as many tests as the rule has cases. Choose the years 2023, 2024, 1900, and 2000.

</details>

<details>
<summary>Answer</summary>

```rust,noplayground
pub fn is_leap_year(year: u32) -> bool {
    year % 4 == 0 && year % 100 != 0 || year % 400 == 0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ordinary_year() {
        assert!(!is_leap_year(2023));
    }

    #[test]
    fn divisible_by_4() {
        assert!(is_leap_year(2024));
    }

    #[test]
    fn divisible_by_100() {
        assert!(!is_leap_year(1900));
    }

    #[test]
    fn divisible_by_400() {
        assert!(is_leap_year(2000));
    }
}
#
# fn main() {}
```

With the original function, only `divisible_by_400` fails, and its name tells you directly which part of the rule was left out. After you fix it, these tests go on protecting the function.

If you had only tested 2023 and 2024, the mistake would have stayed hidden.

</details>

## 6. Can You Implement It?

Think about it · after Episode 8

In your own `crate`, `Robot` and `Greet` are defined by you. Which of these can you write?

```rust,ignore
impl Display for Robot { ... }
impl Greet for String { ... }
impl Display for Vec<Robot> { ... }
impl Greet for Vec<i32> { ... }
impl String { fn shout(&self) { ... } }
```

<details>
<summary>Hint</summary>

At least one of the `trait` and the type must be your own. Does `Vec<Robot>` count as your type?

</details>

<details>
<summary>Answer</summary>

The first, the second, and the fourth.

- `Display for Robot`: the type is yours.
- `Greet for String` and `Greet for Vec<i32>`: the `trait` is yours.

The third isn't allowed. Although what's inside is `Robot`s, `Vec` still belongs to the standard library, and so does `Display`. You can wrap it in a newtype: `struct Team(Vec<Robot>);`.

The fifth isn't allowed either. Methods that don't go through a `trait` can only be added to your own types. Define a `trait` instead, and implement it for `String`.

</details>

## 7. Which Number Should Change?

Think about it · after Episode 10

Your library is currently at `2.3.1`. What should the next version be after each of these changes?

1. Fixed a bug that calculated tax incorrectly.
2. Added a new function, `total_with_tip`.
3. Changed `total(prices: &[i32])` to `total(prices: &[i64])`.
4. Added a variant, `Euro`, to the public `enum Currency`.
5. Rewrote a private function to make it faster.

<details>
<summary>Hint</summary>

Ask yourself: if other people don't change a single word of their programs, will they still compile, and still give the expected results?

</details>

<details>
<summary>Answer</summary>

1. `2.3.2`: a fix, with usage unchanged.
2. `2.4.0`: a new feature, and the old usage still works.
3. `3.0.0`: the `&[i32]` that others pass in will no longer compile.
4. `3.0.0`: other people's `match`es will be missing a case.
5. `2.3.2`: the outside can't see private functions, and only notices that things got faster.

The fourth is the easiest to overlook. If you already know that you'll be adding variants later, you can put `#[non_exhaustive]` on the `enum`, which requires other people's `match`es to have a `_` ready.

</details>
