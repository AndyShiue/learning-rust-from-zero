# Lifetime Bounds

## Goal of This Episode

Understand what `T: 'a` means.

## Main Text

A generic `T` can be any type, including **a type that carries references**. If `T` is `&str`, then `&'a T` is "a reference to a reference":

```ignore
&'a T ---> T (that is, &str) ---> string
```

The outer reference can be used throughout `'a`, so during that time, the reference inside must be valid as well. Otherwise, following it would lead nowhere.

This condition is written `T: 'a`, and reads as "whatever is borrowed inside `T` stays valid at least during `'a`":

```rust,editable
struct Holder<'a, T: 'a> {
    value: &'a T,
}

fn main() {
    let n = 42;
    let h = Holder { value: &n };
    println!("{}", h.value);
}
```

It looks a lot like `T: Clone`. Both require `T` to meet a condition, so this one is called a **lifetime bound**.

Types that don't borrow anything, such as `i32` and `String`, meet the condition for any `'a`, because there's nothing in them that can expire.

### You Rarely Need to Write It

When the compiler sees that a field is `&'a T`, it knows that `T: 'a` must be required, and adds it automatically. So the example above can be written as just `struct Holder<'a, T>`. The main reason to know this syntax is to be able to read other people's programs and the standard library.

### `T: 'static`

This is the one you'll meet most often: `T` contains no borrows that can expire. `String` and `i32` qualify, and so does `&'static str`, but a `&str` borrowed from a local variable doesn't.

Note that it **doesn't** say the value lives until the program ends. It only says "keep it for as long as you like; nothing borrowed inside it will expire and cause trouble". Chapter 10 introduces **threads**, which let a program do several things at the same time. This guarantee is needed when you hand data over to another thread.

### Lifetimes Can Be Compared with Each Other Too

`'b: 'a` means "`'b` is at least as long as `'a`".

Take the excerpt from the previous episode. If it's borrowed once more, the type is `&'a Excerpt<'b>`: the outer `'a` is the time during which "the excerpt is borrowed", and the inner `'b` is the time during which "the excerpt borrows the book". While the excerpt is still borrowed, the book must of course still be there, so it has to be `'b: 'a`. The compiler can see this for itself, and you don't need to write it. For an example where you really do have to write it, see "`'a: 'b`" in Appendix II.

## Recap

- `T: 'a` means that whatever is borrowed inside `T` is valid during `'a`.
- A type without any borrows meets every lifetime bound.
- `T: 'static` means "contains no borrows that can expire", not "lives until the program ends".
- Most of the time, the compiler infers it automatically.
