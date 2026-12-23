# `union`

## Goal of This Episode

Get to know `union`, which shares a single piece of memory.

## Main Text

A `union` is written like a `struct`, but all its fields **share the same piece of memory**:

```rust,editable
#[repr(C)]
union Number {
    int: u32,
    float: f32,
}

fn main() {
    let n = Number { float: 1.0 };

    // SAFETY: any 32 bits make a valid u32
    let bits = unsafe { n.int };
    println!("{:#x}", bits); // 0x3f800000
}
```

We put in an `f32` and take it out as a `u32`, so what we see is what `1.0` really looks like in memory.

### Why Is Reading `unsafe`?

A `union` doesn't remember which field is currently in it; that's up to you. If one of the fields is a `bool` but there's a 42 in memory, reading it is undefined behavior.

Writing is safe, because it only overwrites what was there.

### Compared with `enum`

An `enum` is also "one of several kinds", but it stores an extra number to remember which kind it currently is, so `match` is safe. A `union` is like an `enum` without the number.

In everyday use, always choose `enum`. `union` is mainly used for communicating with C, because C has such a thing. If you just want to see the bits of a floating-point number, use `1.0_f32.to_bits()`.

## Recap

- The fields of a `union` share the same piece of memory, and it doesn't remember which one is currently in it.
- Reading a field requires `unsafe`.
- It's mainly used in FFI; in everyday use, choose `enum`.
