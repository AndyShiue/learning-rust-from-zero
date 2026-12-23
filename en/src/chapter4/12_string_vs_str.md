# `String` vs `&str`

## Goal of This Episode

Tell the two string types apart, and know when to use which.

## Main Text

Now that we know about owning and borrowing, the difference between the two is clear:

| | `String` | `&str` |
|---|---|---|
| Relation to the string's contents | **Owns** it | **Borrows** it |
| Can it be changed? | Yes | No |
| On leaving the scope | Cleans up the string | Does nothing |

A `&str` can look at a string anywhere: `"hello"` written in the code, or part of some `String`:

```rust,editable
fn main() {
    let s = String::from("hello world");
    let word: &str = &s[0..5];
    println!("{}", word); // hello
}
```

```ignore
s ----> hello world
        ^^^^^
word ---+  starts at h, length 5
```

### Use `&str` for Parameters

The `count` in Episode 8 took a `&String`, so we couldn't write `count("hi")`, because that's a `&str`. Change the parameter to `&str`, and it accepts both:

```rust,editable
fn count(text: &str) -> i32 {
    let mut n = 0;
    for _ in text.chars() {
        n += 1;
    }
    n
}

fn main() {
    let s = String::from("hey");
    println!("{}", count(&s)); // 3
    println!("{}", count("hi")); // 2
}
```

When you pass in `&s`, Rust automatically turns the `&String` into a `&str` that looks at the whole string. How this conversion works will be explained later; for now, it's enough to know that you can do this.

So the custom is: **a function that only needs to read a string should have a `&str` parameter**.

### When to Use `String`

When you need to **own** the string:

- Storing it in a `struct`, such as a robot's `name`.
- Building a new string inside a function and handing it to the outside.
- Changing it.

```rust,editable
fn greeting(name: &str) -> String {
    format!("Hello, {}!", name)
}

fn main() {
    let message = greeting("Ming");
    println!("{}", message);
}
```

It receives a borrowed `&str` and hands out a newly made `String`. This kind of signature is very common.

## Recap

- A `String` owns a string, and a `&str` borrows one.
- Use `&str` for read-only parameters; a `&String` is converted automatically.
- Use `String` to store a string, change it, or hand out a new one.
