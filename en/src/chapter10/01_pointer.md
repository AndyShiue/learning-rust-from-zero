# Pointers

## Goal of This Episode

Get to know memory addresses, and what a reference really is inside the computer.

## Main Text

Before we talk about multithreading, let's take a good look at something we've been using all along: what exactly is a reference?

### Addresses

Think of memory as a very long street, where each lot can hold one byte and has a house number. That number is the **address**.

A value is placed at some address. What a reference records is that number:

```rust,editable
fn main() {
    let x = 42;
    let r = &x;
    println!("Value: {}", r);
    println!("Address: {:p}", r); // May be different each time you run it
}
```

`{:p}` prints an address, which is customarily shown in hexadecimal.

Things whose "content is an address" are all called **pointers**. `&T`, `&mut T`, `Box<T>`, and `Rc<T>` are all pointers. The differences lie in the rules: who owns the data, whether it can be changed, and when it's cleaned up. The keys from Chapter 4, Episode 1 are really pointers.

### Following an Address

In Chapter 4, Episode 8, we learned that `*r` gets the value a reference points to. Now we can put it more concretely: `*` means **walking to the address** to see what's there. This is called dereferencing.

### Why Pass Addresses Around?

```rust,editable
fn main() {
    println!("{}", size_of::<[i32; 1000]>());  // 4000
    println!("{}", size_of::<&[i32; 1000]>()); // 8
}
```

However big the data is, an address is only 8 bytes (on a 64-bit computer). Moving 4000 bytes back and forth takes time, and telling someone "it's over here" is much faster.

The price is one extra trip before you can see the data. So for something very small, such as an `i32`, simply copying it is actually faster.

### Pointers That Carry a Bit More

As Appendix I explained, besides the address, `&str` and `&[T]` must also record a length, so they're 16 bytes, and they're called fat pointers. With only the address, nobody would know where to stop reading.

### What Does This Have to Do with Multithreading?

Since a pointer is just a number, it can be copied many times. When many people hold the same number, they'll all walk to **the same place**. That's easy to manage while only one person is working. But if several people walk over at the same time, some reading and others changing things, there's going to be trouble. Everything in this chapter revolves around this problem.

## Recap

- Every spot in memory has an address, and a pointer is a value that records an address.
- `&T`, `&mut T`, `Box<T>`, and `Rc<T>` are all pointers.
- `*` follows an address to find the data.
- Several pointers can point to the same place, which is the root of multithreading problems.
