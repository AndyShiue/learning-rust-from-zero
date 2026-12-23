# `AsRef<T>` / `AsMut<T>`

## Goal of This Episode

Understand parameters like `impl AsRef<str>`.

## Main Text

The file functions we're about to learn have parameters written as `impl AsRef<Path>`. Let's first see what `AsRef` is.

`AsRef<T>` means "can lend out a `&T`":

```rust,editable
fn count_bytes(text: impl AsRef<str>) -> usize {
    text.as_ref().len()
}

fn main() {
    println!("{}", count_bytes("Hello")); // &str
    println!("{}", count_bytes(String::from("Hello"))); // String

    let s = String::from("Hello");
    println!("{}", count_bytes(&s)); // &String, and s can still be used
    println!("{}", s);
}
```

`String` and `&str` can both lend out a `&str`, so both are accepted. Inside the function, calling `as_ref()` gives you the `&str`.

### How Is It Different from Just Writing `&str`?

If you only accept strings, just write `&str`, which is simpler. `AsRef` suits situations where **many types make sense**. For example, the location of a file could be a `&str`, a `String`, or the `Path` from the next episode. With `impl AsRef<Path>`, callers don't need to convert it first.

### How Is It Different from `Deref`?

- `Deref` can have only one target, and Rust uses it automatically.
- `AsRef` can have many targets, but you have to call `as_ref()` yourself. `String` has `AsRef<str>`, `AsRef<[u8]>`, and `AsRef<Path>` all at once.

### How Is It Different from `Into`?

- `impl Into<String>`: I want to **own** it and keep it.
- `impl AsRef<str>`: I only want to **borrow it for a look**.

Just by seeing which one a signature uses, you know how the function plans to use your data.

### `AsMut`

This is the version that can lend out a `&mut T`, and it's less common:

```rust,editable
fn clear_all(nums: &mut impl AsMut<[i32]>) {
    for n in nums.as_mut() {
        *n = 0;
    }
}

fn main() {
    let mut a = vec![1, 2, 3];
    let mut b = [4, 5];
    clear_all(&mut a);
    clear_all(&mut b);
    println!("{:?} {:?}", a, b);
}
```

`Vec`s and arrays can both lend out a `&mut [i32]`, so either can be passed in.

## Recap

- `impl AsRef<T>` accepts any type that can lend out a `&T`, which you get with `as_ref()`.
- It suits situations where callers may have many different types.
- Use `Into` when you want to keep it, and `AsRef` when you only borrow it to look at.
