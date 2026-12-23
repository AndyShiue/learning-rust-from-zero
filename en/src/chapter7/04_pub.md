# `pub` Visibility

## Goal of This Episode

Decide which things the outside can use.

## Main Text

There's really only one rule: **anything without `pub` can only be used by the module it's in and that module's submodules.**

So things in the same module can use each other, and a submodule can use the private things of the modules around it, but those outside can't see in.

### A `struct`'s Fields Are Decided One by One

```rust,editable
mod bank {
    pub struct Account {
        pub owner: String,
        balance: i32, // Private
    }

    impl Account {
        pub fn new(owner: String) -> Self {
            Self { owner, balance: 0 }
        }

        pub fn deposit(&mut self, amount: i32) {
            if amount > 0 {
                self.balance += amount;
            }
        }

        pub fn balance(&self) -> i32 {
            self.balance
        }
    }
}

fn main() {
    let mut a = bank::Account::new(String::from("Ming"));
    a.deposit(100);
    a.deposit(-9999); // Has no effect
    println!("{} has {} dollars", a.owner, a.balance());
    // a.balance = 1000000; // Not allowed: balance is private
}
```

`pub struct` only makes the type's name public. **The fields are still private**, and you add `pub` to them one at a time. The same goes for tuple `struct`s, as in `pub struct Point(pub i32, pub i32);`. The `impl` block itself doesn't need it; to make a method public, put `pub` in front of that method.

Why hide `balance`? Because then we can **guarantee** that it's never changed carelessly. The only way to change the balance is through `deposit`, and `deposit` checks the amount. If something is wrong with a balance, we only need to look at the `bank` module, rather than searching the whole project.

If a `struct` has private fields, the outside can't create it directly with `Account { ... }` either, so it usually provides a `new`.

### `enum`s and `trait`s Are Public as a Whole

All the variants of a `pub enum` become public along with it, because if some were hidden, others couldn't write a complete `match`.

All the methods of a `pub trait` become public along with it too, because a specification is there for others to see.

### Public, but Not to Everyone

- `pub(crate)`: the whole `crate` can use it, but other `crate`s can't see it.
- `pub(super)`: the module one level up can use it.
- `pub(in crate::some::path)`: the specified area can use it. This one is less common.

`pub(crate)` is used a lot. It says, "This is a tool we share internally, and it isn't for users."

### To Use a `trait`'s Methods, Bring the `trait` In First

```rust,editable
mod animal {
    pub trait Speak {
        fn speak(&self);
    }

    pub struct Dog;

    impl Speak for Dog {
        fn speak(&self) {
            println!("Woof");
        }
    }
}

use animal::Speak; // Without this line, speak can't be called below

fn main() {
    animal::Dog.speak();
}
```

When a method belongs to a `trait`, you must `use` that `trait` before you can call it. In the future, if the documentation clearly says that a method exists but the compiler says it can't find it, check first whether you're missing a `use`.

### What's Public Is the API

Everything a `crate` makes public, taken together, is its **API** (application programming interface), which is how others deal with it. When you use `Vec`, you only need to know its API, such as `push` and `len`, and not how it arranges memory inside. And because you don't know, the authors of the standard library can improve the inside without breaking your program.

So make it a habit: **start with everything private, and only make something public when you're sure it's needed**. It's easy to add `pub`, but hard to take it back.

## Recap

- Things are private by default, and only their own module and its submodules can use them.
- The fields of a `pub struct` need their own `pub`; `pub enum` and `pub trait` are public as a whole.
- Private fields guarantee that the outside can't change the data carelessly.
- `pub(crate)` is public only within your own `crate`.
- To use a `trait`'s methods, that `trait` must be in scope.
