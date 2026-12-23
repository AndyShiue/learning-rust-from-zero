# Generic `impl`

## Goal of This Episode

Add methods to a generic type.

## Main Text

```rust,editable
#[derive(Debug)]
struct Pair<T> {
    first: T,
    second: T,
}

impl<T> Pair<T> {
    fn new(first: T, second: T) -> Self {
        Self { first, second }
    }

    fn first(&self) -> &T {
        &self.first
    }

    fn swap(self) -> Self {
        Self { first: self.second, second: self.first }
    }
}

fn main() {
    let p = Pair::new("left", "right").swap();
    println!("{:?} {}", p, p.first());
}
```

When you first see `impl<T> Pair<T>`, it seems odd that `<T>` is written twice. The two have different jobs:

- `impl<T>`: the **declaration**. "From here on, there's a type parameter called `T`."
- `Pair<T>`: the **use**. "I'm adding methods to `Pair<T>`."

Read together: "For any type `T`, add these methods to `Pair<T>`."

### Why Does It Have to Be Declared?

Because you can also add methods to just one kind of `Pair`:

```rust,editable
struct Pair<T> {
    first: T,
    second: T,
}

impl Pair<i32> {
    fn sum(&self) -> i32 {
        self.first + self.second
    }
}

fn main() {
    println!("{}", Pair { first: 3, second: 4 }.sum()); // 7
}
```

`impl Pair<i32>` doesn't declare any parameters, because `i32` is a type that really exists. Now only `Pair<i32>` has `sum`; `Pair<&str>` doesn't.

If you wrote `impl Pair<T>` without declaring it, Rust would think `T` is some type that's really named `T`, and then say it can't find it.

Implementing a `trait` for a generic type works the same way: `impl<T> SomeTrait for Pair<T> { ... }`.

## Recap

- In `impl<T> Pair<T>`, the first `<T>` is the declaration and the second is the use.
- `impl Pair<i32>` adds methods to this one type only.
- To implement a `trait`, write `impl<T> SomeTrait for Pair<T>`.
