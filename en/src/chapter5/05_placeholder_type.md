# The Placeholder Type `_`

## Goal of This Episode

Write only part of a type and leave the rest to the compiler.

## Main Text

When a type has several layers, you sometimes only want to spell out the outer one. Put `_` in the parts you don't want to write, and ask Rust to infer them:

```rust,editable
fn main() {
    let scores: Vec<_> = vec![85, 92, 78];
    let pair: (_, f64) = ("temperature", 36.5);
    println!("{:?} {:?}", scores, pair);
}
```

`Vec<_>` says, "This is a `Vec`. Work out for yourself what's in it." The compiler infers `Vec<i32>`. You can use it in a turbofish too.

`_` doesn't mean "any type will do". It still stands for **one definite type**; it's just not written by you. If it can't be inferred, the program still won't compile.

In these two examples, you could actually leave out the types altogether. In Chapter 6, though, we'll run into situations where we must say that the outside is a `Vec`, but the type inside it is very long. That's when `Vec<_>` really comes in handy.

The underscore is back, but with a different meaning: `_` in a pattern means "ignore this value", while `_` in a type means "please infer this type".

## Recap

- Writing `_` where a type is expected asks the compiler to infer that part.
- `Vec<_>` is a common use.
