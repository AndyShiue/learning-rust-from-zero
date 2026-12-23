# `Vec` and Ownership

## Goal of This Episode

Iterate over a `Vec` and pass it around without losing it by accident.

## Main Text

### The `&` When Iterating

```rust,compile_fail
fn main() {
    let names = vec![String::from("Ming"), String::from("Hua")];

    for name in names {
        println!("{}", name);
    }

    println!("{}", names.len()); // Error: names has been used up
}
```

`for name in names` takes the entire `Vec` away, then hands the `String`s inside to `name` one by one. At the end of each round, that `String` is cleaned up.

If you only want to have a look, just borrow it:

```rust,editable
fn main() {
    let names = vec![String::from("Ming"), String::from("Hua")];

    for name in &names {
        println!("{}", name); // name has type &String
    }

    println!("{} people in total", names.len());
}
```

`in &names` iterates over a borrowed `Vec`, so each `name` you get is borrowed too.

For the same reason, you can't move a `String` out with `let n = names[0];`, because a `Vec` can't have a gap in the middle. Write `&names[0]` to borrow it, or `names[0].clone()` to make a copy.

### Use Slices for Parameters

`String` and `&str` are a pair, and so are `Vec` and slices:

| Owns | Borrows |
|---|---|
| `String` | `&str` |
| `Vec<i32>` | `&[i32]` |

So a function that only needs to read should take a slice. A `&Vec<i32>` is automatically converted to a `&[i32]`:

```rust,editable
fn average(scores: &[i32]) -> i32 {
    let mut total = 0;
    let mut count = 0;
    for score in scores {
        total += score;
        count += 1;
    }
    if count == 0 { 0 } else { total / count }
}

fn main() {
    let scores = vec![85, 92, 78];
    println!("{}", average(&scores));      // 85, you can pass a Vec
    println!("{}", average(&scores[1..])); // 85, or part of one
    println!("{}", average(&[60, 80]));    // 70, or an array
    println!("{:?} is still here", scores);
}
```

`scores` is borrowed, so each `score` you get while iterating is borrowed too, with type `&i32`, just as with `&names` above. The reason `total += score` works without a `*` is that the standard library lets integers add, subtract, multiply, and divide directly with a `&i32`. Comparisons don't get this convenience. In `score > 60`, the two sides have different types, so it doesn't compile; write `*score > 60` instead.

If a function needs to **change** each element without changing how many there are, its parameter should be `&mut [i32]`.

### Adding While Iterating?

```rust,compile_fail
fn main() {
    let mut nums = vec![1, 2, 3];
    for n in &nums {
        nums.push(*n); // Error: we're iterating over it, so it can't be changed
    }
}
```

`push` may make the `Vec` move house, and then the `for`, halfway through, would be looking at memory that has already been given back. This is a very practical use of the borrowing rules: in many languages, this program compiles and then mysteriously breaks one day.

The right way is to put what you want to add into another `Vec`, then add it after you've finished iterating.

## Recap

- `for x in v` uses up `v`; `for x in &v` only borrows it, and `x` is a reference.
- You can't move elements out of a `Vec`; borrow or `clone` them.
- `Vec<T>` and `&[T]` are like `String` and `&str`: one owns, the other borrows.
- Use `&[T]` for read-only parameters; iterating over it gives you `&T`s, so add `*` when you need the value.
- You can't add or remove elements while iterating.

Congratulations on finishing Chapter 4! 🎉 This is the most crucial chapter of the whole tutorial. Ownership guarantees that memory is given back exactly once, borrowing saves everyone from moving things back and forth, and the compiler checks it all before the program runs. If it still feels a little hazy, that's normal. Every chapter from here on uses these ideas again and again, and you'll grow more and more familiar with them.
