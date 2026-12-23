# `unsafe`

## Goal of This Episode

Understand what `unsafe` is, and what it isn't.

## Main Text

Rust's compiler proves that your program has no memory problems. But some things are perfectly correct, and yet the compiler isn't capable of proving them. Examples are communicating directly with the hardware or the operating system, or something like `split_at_mut`, where "I guarantee that these two parts don't overlap".

`unsafe` is used to say: "**I'm the one guaranteeing this part. Please trust me.**"

`Vec`, `Rc`, and `Mutex` in the standard library all have `unsafe` inside. They wrap up the dangerous parts and offer safe methods to the outside. Most people only need to use them, and don't need to write any themselves.

### What If the Guarantee Is Wrong?

Then you get **undefined behavior** (UB). When optimizing (finding ways to make a program run faster), the compiler assumes that this kind of thing never happens. Once it does, anything is possible: a wrong answer, a crash, or everything seeming perfectly normal until one day you change the version of the compiler and things go wrong.

If you don't use `unsafe`, Rust guarantees that none of the following will happen:

- Using memory that's already been cleaned up, or cleaning it up twice.
- Data races.
- Reading memory that hasn't had a value put in it yet.
- Having a value that makes no sense, such as a `bool` that's neither `true` nor `false`.

### What Extra Abilities Does It Give?

`unsafe` **doesn't** turn off borrow checking or type checking. It only opens up five more things:

1. Accessing data through **raw pointers**.
2. Calling `unsafe` functions.
3. Implementing `unsafe` `trait`s.
4. Using `static mut` (next episode).
5. Reading the fields of a `union` (Episode 20).

### Raw Pointers

`*const T` and `*mut T` are pointers with just an address and no rules at all: there can be many `*mut`s at the same time, they may point to something that's already been cleaned up, and they may not point to anything at all.

```rust,editable
fn main() {
    let mut x = 5;
    let p = &raw mut x; // *mut i32; creating a pointer is safe

    // SAFETY: p points to x, x is still here, and nobody else is using it
    unsafe {
        *p = 10; // Using it is the dangerous part
    }
    println!("{}", x);
}
```

`&raw const x` and `&raw mut x` create a raw pointer directly. Older programs write `&mut x as *mut i32`, which creates a real reference along the way. References have many rules. For example, they must point to a valid value, and a `&mut` must be exclusive. If any of these isn't met, it may be undefined behavior even if you never actually use the reference. So the new way is safer.

### `unsafe fn`

```rust,editable
/// Returns the element at index `i` without checking the range.
///
/// # Safety
///
/// `i` must be less than `v.len()`.
unsafe fn get_fast(v: &[i32], i: usize) -> i32 {
    // SAFETY: the caller guarantees that i is within range
    unsafe { *v.get_unchecked(i) }
}

fn main() {
    let v = [10, 20, 30];
    // SAFETY: 1 is less than 3
    let n = unsafe { get_fast(&v, 1) };
    println!("{}", n);
}
```

`unsafe fn` means "before calling me, there are some conditions that **you** are responsible for". The conditions are written under `# Safety` in the documentation. Wrapping the call in `unsafe { }` says that you've already confirmed them.

There's another `unsafe { }` inside `get_fast`. `unsafe fn` is only addressed to **the caller**. Inside, you still have to mark the places that are really dangerous, or the compiler will warn you.

### `unsafe trait`

`Send` and `Sync` are `unsafe` `trait`s. Writing `unsafe impl Send for MyType {}` yourself is a guarantee that it really can be handed to other threads, and the compiler won't check. So be very careful when you write it.

Here, `unsafe` is addressed to **the implementer**. People who use this `trait` don't need to write `unsafe` when calling its methods.

### Wrapping `unsafe` Up Well

The most important principle is this: **no matter how others use your safe functions, they must never be able to cause undefined behavior.**

- Keep the scope of `unsafe` as small as possible.
- Write a `// SAFETY:` in every place, explaining why it's all right. If you can't write one, you aren't sure yet.
- Run your tests with Miri, which can find a lot of undefined behavior.

`unsafe` doesn't mean that there's necessarily something wrong with the program. It means that **this part needs a person to check it**. Having only these few lines in a whole project that need extra care is already much better than having to be careful everywhere.

## Recap

- `unsafe` is where you guarantee what the compiler can't check.
- It only opens up five more operations, and doesn't turn off the other checks.
- If your guarantee is wrong, that's undefined behavior, and anything can happen.
- Keep it small, write a `// SAFETY:`, and wrap it in a safe function.
