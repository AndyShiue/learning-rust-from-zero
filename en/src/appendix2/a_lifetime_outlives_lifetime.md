# `'a: 'b`

## Goal of This Episode

Express that "this lifetime is at least as long as that one".

## Main Text

> Supplements the lifetimes in Chapter 5.

In Chapter 5, Episode 26, we saw `T: 'a`, which means that the references inside `T` live at least as long as `'a`. Both sides of the colon can also be lifetimes:

```rust,ignore
'a: 'b // 'a is at least as long as 'b
```

It reads as "`'a` outlives `'b`".

### When Do You Need It?

Suppose there's a configuration that's there from beginning to end. Each request can specify a language, and if it doesn't, the default from the configuration is used:

```rust,compile_fail
struct Config {
    default_language: String,
}

fn pick_language<'c, 'r>(config: &'c Config, requested: Option<&'r str>) -> &'r str {
    match requested {
        Some(language) => language,
        None => &config.default_language, // Error
    }
}

fn main() {}
```

The return type says that the result can live as long as `'r`. But in the `None` case, what's returned is borrowed from `config`, which is only guaranteed to live as long as `'c`. The compiler doesn't know which of `'c` and `'r` is longer, so it doesn't agree.

We know that the configuration lives longer, so we just have to tell the compiler:

```rust,editable
struct Config {
    default_language: String,
}

fn pick_language<'c, 'r>(config: &'c Config, requested: Option<&'r str>) -> &'r str
where
    'c: 'r,
{
    match requested {
        Some(language) => language,
        None => &config.default_language,
    }
}

fn main() {
    let config = Config { default_language: String::from("zh-TW") };
    {
        let requested = String::from("en");
        println!("{}", pick_language(&config, Some(&requested)));
    }
    println!("{}", pick_language(&config, None));
}
```

With `'c: 'r`, the compiler can **shorten** a `&'c str` and use it as a `&'r str`. Something that lives long can of course be used for a short while.

### References with Two Layers

You'll most often see this in types where "there's another reference inside a reference". One example is the standard library's tool for producing `Debug` output:

```rust,ignore
pub struct DebugStruct<'a, 'b: 'a> {
    fmt: &'a mut Formatter<'b>,
    // ...
}
```

- `'b`: how long the output destination inside the `Formatter` is borrowed for.
- `'a`: how long the `DebugStruct` borrows the `Formatter` for.

What's inside must live longer than what's outside, so it's `'b: 'a`.

Why not simply use the same `'a` for everything? Try it, and you'll see:

```rust,compile_fail
struct Output<'t> {
    text: &'t mut String,
}

struct Writer<'a> {
    output: &'a mut Output<'a>, // The two layers are tied to the same length
}

fn write_twice(output: &mut Output) {
    let first = Writer { output };
    first.output.text.push('1');
    let second = Writer { output }; // Error
    second.output.text.push('2');
}

fn main() {}
```

The `String` inside `Output` has to be borrowed for a long time, so the `Writer` is forced to borrow for just as long, and even after we're done with the first one, `output` still can't be given back. It's no longer a problem once they're split into two lifetimes:

```rust,editable
struct Output<'t> {
    text: &'t mut String,
}

struct Writer<'a, 't: 'a> {
    output: &'a mut Output<'t>,
}

fn write_twice(output: &mut Output) {
    let first = Writer { output };
    first.output.text.push('1');
    let second = Writer { output };
    second.output.text.push('2');
}

fn main() {
    let mut text = String::new();
    write_twice(&mut Output { text: &mut text });
    println!("{}", text);
}
```

### It Can Only Shorten, Not Lengthen

`'a: 'b` describes a fact, and doesn't make anything live longer. If you try to use it to turn a short reference into a long one, the compiler won't agree.

When you call other people's functions, the compiler normally infers these by itself, and you don't need to write them. You only use this when designing functions and types of this kind.

## Recap

- `'a: 'b` means that `'a` is at least as long as `'b`.
- With this guarantee, a `&'a T` can be used as a `&'b T`.
- When there's another reference inside a reference, they should usually be split into two lifetimes.
