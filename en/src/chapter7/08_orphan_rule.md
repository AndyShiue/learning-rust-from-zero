# The Orphan Rule

## Goal of This Episode

Know when you can implement a `trait` for a type.

## Main Text

Suppose we'd like to print a `Vec<i32>` with `{}`:

```rust,compile_fail
use std::fmt;

impl fmt::Display for Vec<i32> { // Error: neither of them is yours
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} numbers", self.len())
    }
}
#
# fn main() {}
```

The rule is that when you write `impl SomeTrait for SomeType`, **at least one of the `trait` and the type must be defined in your own `crate`**. This is called the **orphan rule**. `Display` and `Vec` both belong to the standard library, so this isn't allowed.

### Why Is There Such a Rule?

Suppose there were no such restriction, and you used two `crate`s by other people. One of them makes a `Vec<i32>` print as "3 numbers", and the other as "1, 2, 3". When you write `println!("{}", v)`, which should be used? There's nothing wrong with either `crate` on its own, but together they no longer work.

By requiring that "at least one is your own", it can never happen that two people who don't know each other write different versions for the same pair of `trait` and type.

### What You Can Do

**Your own type + someone else's `trait`**: we've been doing this all along, as in `impl Display for Point`.

**Someone else's type + your own `trait`**: this is fine too. It lets you add new methods to other people's types:

```rust,editable
// How far apart the largest and the smallest are
trait Spread {
    fn spread(&self) -> Option<i32>;
}

impl Spread for Vec<i32> {
    fn spread(&self) -> Option<i32> {
        let max = self.iter().max()?;
        let min = self.iter().min()?;
        Some(*max - *min)
    }
}

fn main() {
    println!("{:?}", vec![1, 2, 4].spread());
}
```

Writing `impl Vec<i32> { fn spread... }` directly isn't allowed, though. Methods that don't go through a `trait` can only be added to your own types. Methods added through a `trait` only appear when you `use` that `trait`, so even if names clash, they can be told apart.

This technique is very common. When a `crate` tells you to `use SomethingExt;`, this is what's going on.

### What If Neither of Them Is Yours?

Wrap it in a newtype, and it becomes your type:

```rust,editable
use std::fmt;

struct Scores(Vec<i32>);

impl fmt::Display for Scores {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let texts: Vec<String> = self.0.iter().map(|n| n.to_string()).collect();
        write!(f, "{}", texts.join(", "))
    }
}

fn main() {
    println!("{}", Scores(vec![85, 92, 78])); // 85, 92, 78
}
```

(`join` connects many pieces of text with the given separator.)

The rules for `trait`s with type parameters are a bit more detailed; for example, `impl From<YourOwnType> for String` is allowed. There's no need to memorize them. If something isn't allowed, the compiler will say so.

## Recap

- To implement a `trait`, at least one of the `trait` and the type must be defined by you.
- This keeps different `crate`s from conflicting with each other.
- You can use your own `trait` to add methods to someone else's type.
- When neither is yours, wrap the type in a newtype.
