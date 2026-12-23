# `cargo test`

## Goal of This Episode

Write tests, and have the computer check your program for you.

## Main Text

After changing a program, how do you know whether you've broken something that used to work? Trying everything by hand each time is tiring, and it's easy to miss something. If you write the checks as code, a single command can run them all again:

```rust,noplayground
pub fn discount(price: i32, is_member: bool) -> i32 {
    if is_member && price >= 100 {
        price - 10
    } else {
        price
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn member_gets_discount() {
        assert_eq!(discount(100, true), 90);
    }

    #[test]
    fn small_order_has_no_discount() {
        assert_eq!(discount(99, true), 99);
    }

    #[test]
    fn guest_has_no_discount() {
        assert_eq!(discount(500, false), 500);
    }
}
#
# fn main() {}
```

Run:

```bash
cargo test
```

It goes through each test and tells you which ones passed and which ones failed.

### Taking It Apart

- `#[test]`: marks this function as a test. It passes as long as it doesn't panic.
- `assert_eq!(a, b)`: the two must be equal; otherwise it panics and shows both values.
- `#[cfg(test)]`: this module is only compiled when testing, and doesn't end up in the real program.
- `use super::*;`: brings in everything from one level up. Since the tests are a submodule, even **private functions** can be tested.

There are also `assert!(condition)`, where the condition must be true, and `assert_ne!(a, b)`, where the two must not be equal.

They aren't only for tests. An ordinary program can also use `assert!` to check something that "can't possibly be false here". If the check takes a lot of time, you can use `debug_assert!`, which disappears automatically in the release version.

### Testing Cases That Should Panic

```rust,noplayground
fn withdraw(balance: i32, amount: i32) -> i32 {
    if amount > balance {
        panic!("not enough money");
    }
    balance - amount
}

#[test]
#[should_panic(expected = "not enough money")]
fn cannot_overdraw() {
    withdraw(100, 200);
}
#
# fn main() {}
```

`panic!("...")` deliberately makes the program panic, with this message attached. With `#[should_panic]`, the test only passes if there is a panic. `expected` goes further and checks the message, so that a panic for some other reason isn't mistaken for success.

Another common marker is `#[ignore]`, for tests that take a long time or need a special environment. They're normally skipped, and you can run them with `cargo test -- --ignored` when you want to.

### What Should You Test?

What's most worth testing is **the edges**: exactly 100 dollars, 99 dollars, 0 dollars, an empty list. Those are the places where mistakes love to hide. Also, each time you fix a mistake, add a test for it, to make sure it never comes back.

When you read someone else's program, the tests are an excellent manual too. They show directly how each function is used and what the result should be.

## Recap

- A function with `#[test]` is a test, and `cargo test` runs it.
- Check results with `assert_eq!`, `assert!`, and `assert_ne!`.
- By convention, `#[cfg(test)] mod tests` goes at the end of the file, with `use super::*;` in it.
- `#[should_panic]` tests cases that should panic.
