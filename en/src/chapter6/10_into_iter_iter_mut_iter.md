# `into_iter` / `iter_mut` / `iter`

## Goal of This Episode

Choose whether to borrow or take while iterating.

## Main Text

There are three ways to go through a `Vec`, matching the three ways of passing things under ownership:

| Method | With `for` | What you get each time | Is `v` still there afterwards? |
|---|---|---|---|
| `v.iter()` | `for x in &v` | `&T`, borrowed to look | Yes |
| `v.iter_mut()` | `for x in &mut v` | `&mut T`, borrowed to change | Yes |
| `v.into_iter()` | `for x in v` | `T`, taken away | No, used up |

```rust,editable
fn main() {
    let mut names = vec![String::from("Ming"), String::from("Hua")];

    for name in &names {
        println!("I see {}", name);
    }

    for name in &mut names {
        name.push_str(" (student)"); // Changes the contents directly
    }
    println!("{:?}", names);

    let mut last = String::new();
    for name in names {
        last = name; // We can take it away
    }
    println!("{}", last);
}
```

You can change numbers too; just remember the `*`:

```rust,editable
fn main() {
    let mut scores = vec![50, 60];
    for s in &mut scores {
        *s += 10;
    }
    println!("{:?}", scores); // [60, 70]
}
```

### How to Choose

It's the same as choosing between `&self`, `&mut self`, and `self`: consider `iter` first, use `iter_mut` if you need to make changes, and use `into_iter` when you need to own the elements and no longer need the original collection.

### Why Does the Same `for` Have Three Results?

`for` always calls `into_iter`. The difference lies in **whose** `into_iter` it is. `Vec<T>`, `&Vec<T>`, and `&mut Vec<T>` are three different types, and the standard library has written an `IntoIterator` for each of them:

- The one for `Vec<T>` gives `T`.
- The one for `&Vec<T>` gives `&T`, the same as `iter()`.
- The one for `&mut Vec<T>` gives `&mut T`, the same as `iter_mut()`.

There's no special rule. It's just a `trait` with different implementations for different types.

## Recap

- `iter` borrows to look, `iter_mut` borrows to change, and `into_iter` takes away.
- `for x in &v`, `&mut v`, and `v` correspond to these three.
- Use `iter` when you only need to read.
