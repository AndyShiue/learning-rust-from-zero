# `extern crate`

## Goal of This Episode

Understand the `extern crate` in older programs.

## Main Text

> Supplements Chapter 7.

When you read older programs, you may see this at the beginning of a file:

```rust,ignore
extern crate rand;
```

It means "I want to use an external `crate` called `rand`". You used to have to write this once for every external `crate`. Now you only need to list it under `[dependencies]` in `Cargo.toml`, so **you normally don't need to write it**.

It doesn't download anything for you; you still have to list it in `Cargo.toml`.

### It's Different from `use`

- `extern crate rand;`: lets the program know about the `crate` called `rand`.
- `use rand::random_range;`: brings in a name from inside it, so that you can type less.

You can also give it an alias while you're at it: `extern crate rand as random;`. Now you can just write `use rand as random;`.

### Where It's Still Used

Some very rare situations still need it. For example, a program that doesn't use the standard library gets `Vec` and `String` with `extern crate alloc;`.

Also, the examples in this tutorial that use external `crate`s have a hidden `extern crate` line at the beginning. That's because I test every example automatically, and the testing tool doesn't run through Cargo, so it needs this line to find them. When you copy an example into your own project, you can delete it.

## Recap

- `extern crate` is the older way to let a program know about an external `crate`; now you only need `Cargo.toml`.
- `use` brings in names, and is a different thing.

Congratulations on finishing Part I! 🎉 From your first `println!` to here, you've traveled through the very core of Rust. From now on, you can perfectly well find things that interest you to read or write.

Part II covers more advanced topics: multithreading, advanced language features, and async. They're not any more mysterious. It's just that everyday programs seldom use all of them at once.
