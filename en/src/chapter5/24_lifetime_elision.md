# Lifetime Elision Rules

## Goal of This Episode

See why most functions don't need `'a`.

## Main Text

We've certainly written functions like this one before, without marking any lifetimes:

```rust,editable
fn first_three(s: &str) -> &str {
    &s[0..3]
}

fn main() {
    println!("{}", first_three("Rust language")); // Rus
}
```

That's because the answer is too obvious: only one reference goes in, so the one coming out must come from it. Rust has collected obvious cases like this into rules and fills them in automatically. This is called **lifetime elision**.

### The Three Rules

1. **Each reference going in has its own lifetime.**
   `fn f(a: &str, b: &str)` is `fn f<'a, 'b>(a: &'a str, b: &'b str)`.
2. **If only one goes in, what comes out has the same one.**
   `fn f(s: &str) -> &str` is `fn f<'a>(s: &'a str) -> &'a str`.
3. **If there's a `&self` or `&mut self`, what comes out has the same one as `self`.**
   A reference returned by a method is usually a part of the value itself.

```rust,editable
struct Robot {
    name: String,
}

impl Robot {
    // Rule 3: the returned &str has the same lifetime as self
    fn name_or(&self, _default: &str) -> &str {
        &self.name
    }
}

fn main() {
    let robot = Robot { name: String::from("Tin") };
    println!("{}", robot.name_or("Nameless"));
}
```

You only need to write lifetimes yourself when the answer still isn't known after applying the rules. In the previous episode, `longer` had two references going in and wasn't a method, so none of the three rules could help.

### This Isn't Guessing

The compiler just applies the rules mechanically, without looking at the body of the function. If what the rules fill in isn't what you mean, for example when the reference returned by a method actually comes from another parameter, you have to annotate it yourself.

When you're reading a program and see a signature with no lifetimes, you can use these three rules to work out how the references are related.

## Recap

- Lifetimes that aren't written are filled in automatically according to three rules.
- You usually don't need to write them when only one reference goes in, or when there's a `&self`.
- You only need to annotate them yourself when the rules can't give an answer.
