# Common `derive` `trait`s

## Goal of This Episode

Meet more abilities that can be generated automatically.

## Main Text

We've already used `Debug`, `Clone`, `Copy`, and `PartialEq`. This episode covers the other common ones.

### Comparing for Equality: `PartialEq` and `Eq`

`PartialEq` provides `==` and `!=`. `Eq` adds no new methods, only one more guarantee: **every value is equal to itself**.

Is there really a value that isn't equal to itself? Yes, there is. Floating-point numbers have a special value called NaN (Not a Number), which means "there's no answer", such as 0.0 divided by 0.0:

```rust,editable
fn main() {
    let nan = 0.0 / 0.0;
    println!("{}", nan == nan); // false
    println!("{}", nan != nan); // true
    println!("{}", nan < 1.0);  // false
    println!("{}", nan > 1.0);  // false
}
```

(The standard library also has a ready-made `f64::NAN`. To check whether a number is NaN, you can't use `==`; use `x.is_nan()`.)

So `f64` only has `PartialEq`, not `Eq`.

### Comparing Order: `PartialOrd` and `Ord`

`PartialOrd` provides `<`, `>`, `<=`, and `>=`. `Ord` guarantees that **any two values can be put in order**, which is what makes sorting safe. NaN is neither greater nor less than any number, so `f64` has no `Ord` either.

```rust,editable
#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Version {
    major: i32,
    minor: i32,
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Level {
    Low,
    Middle,
    High,
}

fn main() {
    let old = Version { major: 1, minor: 9 };
    let new = Version { major: 2, minor: 0 };
    println!("{}", old < new);                // true
    println!("{}", Level::Low < Level::High); // true

    let mut versions = vec![new, old];
    versions.sort();
    println!("{:?}", versions);
}
```

The rules for the generated code are:

- `struct`: compare the first field, and only move on to the next if they're equal. So **the order of the fields matters**.
- `enum`: the variants written earlier are smaller.

`sort()` on a `Vec` requires its elements to have `Ord`, and sorts from smallest to largest.

### How They're Related

```rust,ignore
trait Eq: PartialEq {}
trait PartialOrd: PartialEq { /* ... */ }
trait Ord: Eq + PartialOrd { /* ... */ }
```

The supertraits from the previous episode are back. To have `Ord`, you need all the other three, so the four are often `derive`d together.

### A Default Value: `Default`

```rust,editable
#[derive(Debug, Default)]
struct Settings {
    volume: i32,
    muted: bool,
    name: String,
}

fn main() {
    let s = Settings::default();
    println!("{:?}", s); // 0, false, and an empty string

    let louder = Settings { volume: 80, ..Settings::default() };
    println!("{:?}", louder);
}
```

`Default` provides a reasonable starting value: 0 for numbers, `false` for `bool`, empty for `String` and `Vec`, and `None` for `Option`.

The `..Settings::default()` at the end means "take the other fields from this value". It's great when there are many fields and you only want to change one or two.

### Which Ones Should You Add?

`Debug` can go on nearly everything, and it's handy for debugging. As for the rest, **add them only if they mean something**. How would you say that one robot is greater than another? If you can't, don't add `Ord`.

## Recap

- `PartialEq` provides `==`; `Eq` also guarantees that every value equals itself.
- `PartialOrd` provides `<`; `Ord` also guarantees that any two values can be ordered.
- Because of NaN, floating-point numbers don't have `Eq` or `Ord`.
- `derive`d comparisons follow the order of the fields or variants.
- `Default` provides a default value, and `..value` can fill in the other fields.
