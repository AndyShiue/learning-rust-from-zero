# What `for` Loops Really Are

## Goal of This Episode

See what `for` does behind the scenes.

## Main Text

```rust,editable
fn main() {
    let v = vec![10, 20, 30];

    for x in v {
        println!("{}", x);
    }
}
```

The compiler treats this as roughly the following:

```rust,editable
fn main() {
    let v = vec![10, 20, 30];

    let mut it = v.into_iter();
    while let Some(x) = it.next() {
        println!("{}", x);
    }
}
```

In other words, it gets an iterator first, and then keeps asking for the next one with `while let` until it gets `None`. We've already learned every one of these parts.

### `IntoIterator`

`into_iter` comes from another `trait`, which means "can be turned into an iterator":

```rust,ignore
trait IntoIterator {
    type Item;
    type IntoIter: Iterator<Item = Self::Item>; // Which kind of iterator it turns into
    fn into_iter(self) -> Self::IntoIter;
}
```

After the `in` of a `for`, you can put anything that has `IntoIterator`. A `Vec` itself isn't an iterator, since it has no notion of "where we've got to", but it can be **turned into** one.

Iterators themselves also have `IntoIterator`: they simply hand themselves over. That's why `for x in v.iter()` works too.

### Why Does `for` Use Up a `Vec`?

The signature `into_iter(self)` tells you: it takes `self`, not `&self`. This is why, in Chapter 4, Episode 14, you couldn't use `names` anymore after `for name in names`. Then why does `for name in &names` work? The next episode reveals the answer.

## Recap

- `for x in v` is the same as calling `v.into_iter()` first and then using `while let Some(x) = it.next()`.
- Only things that have `IntoIterator` can go after `in`.
- `into_iter` takes `self`, so it uses up the original value.
