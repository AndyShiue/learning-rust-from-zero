# `dyn` Compatibility

## Goal of This Episode

See why some `trait`s can't be written as `dyn`.

## Main Text

Not every `trait` can go after `dyn`. For example:

```rust,compile_fail
trait Shape {
    fn same_as(&self, other: &Self) -> bool;
}

fn check(a: &dyn Shape) {} // Error: Shape can't be used with dyn

fn main() {}
```

A `trait` that can be used with `dyn` is called **dyn compatible**. (Older documentation says object safe.)

The rules look fussy, but you only need to hold on to one idea: **`dyn` has forgotten the real type, so if calling a method requires knowing the type, it isn't allowed.**

### `Self` in the Parameters

```rust,ignore
fn same_as(&self, other: &Self) -> bool;
```

`Self` means "the same type". Suppose we could call this through `dyn Shape`. `self` might be a circle inside, and `other` might be a square. A circle's `same_as` only knows how to compare with a circle, yet it receives a square, and everything would be a mess. The compiler has no way to confirm that the two are the same type, so it doesn't allow it.

`PartialEq`, which `==` uses, is this kind of `trait`.

### Returning `Self` Directly

```rust,ignore
fn copy(&self) -> Self;
```

The caller doesn't know what type it will get, or how much space to set aside. `Clone` is like this, so there's no `dyn Clone`.

An associated type that has been spelled out, such as `Option<Self::Item>` in `Iterator`, is no problem, because `dyn Iterator<Item = i32>` already says what `Item` is.

### Generic Methods

```rust,ignore
fn save<W: Write>(&self, writer: W);
```

A generic method is generated many times, once for each type, and a vtable can't list infinitely many possibilities. In this situation, you can change the parameter to `&mut dyn Write`.

### Functions without `self`

```rust,ignore
fn create() -> i32;
```

Without a `self`, there's no way to know whose table to look at.

### The Whole `trait` Requires `Sized`

`Clone` has another problem. Appendix I mentioned that it's defined as `trait Clone: Sized`, which requires the implementing type to have a fixed size. But the whole point of `dyn` is that it has no fixed size, so the two contradict each other.

Also, a `trait` with an associated `const` (Episode 5) can't be used with `dyn`. The value is different for each type, and we no longer know which type it is.

### Letting One Method Opt Out

If only a few methods cause trouble, you can add `where Self: Sized`, meaning "this method isn't for `dyn`":

```rust,editable
trait Shape {
    fn area(&self) -> f64;

    fn bigger(self, other: Self) -> Self
    where
        Self: Sized,
    {
        if self.area() >= other.area() { self } else { other }
    }
}

struct Square(f64);

impl Shape for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

fn main() {
    let s: Box<dyn Shape> = Box::new(Square(2.0));
    println!("{}", s.area()); // Fine

    let big = Square(1.0).bigger(Square(3.0)); // Works when the real type is known
    println!("{}", big.area());
}
```

This is how `Iterator` is designed. Methods like `map` and `filter` all have `where Self: Sized`, while the most important one, `next`, doesn't, so you can write `Box<dyn Iterator<Item = i32>>`.

### When Designing Your Own

If you intend your `trait` to be used as a `dyn` by others, keep its methods simple: take `&self` or `&mut self`, and use concrete types for everything else. The compiler checks this, so there's no need to memorize the rules.

## Recap

- `dyn` has forgotten the real type, so methods that need to know it can't be used.
- Common problems: `Self` in the parameters, returning `Self` directly, generic methods, and no `self`.
- Adding `where Self: Sized` lets just that method opt out.
