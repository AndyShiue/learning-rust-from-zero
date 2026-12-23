# `panic!` / `todo!` / `unimplemented!` / `unreachable!`

## Goal of This Episode

Meet four macros that stop the program, and see what each one is trying to tell the reader.

## Main Text

> Supplements Chapters 5 and 7. We used `panic!` in Chapter 7, Episode 6, and the other three are new.

All four panic when they're reached. The difference is in **what they mean**, for the benefit of whoever reads the program.

### `panic!`: Something Has Gone Seriously Wrong

```rust,should_panic
fn set_volume(v: i32) {
    if v < 0 {
        panic!("The volume can't be negative, but got {}", v);
    }
    println!("Volume {}", v);
}

fn main() {
    set_volume(30);
    set_volume(-5);
}
```

Use it when "the caller made a mistake" or "carrying on would only make things worse". For a failure that can reasonably be expected, such as a user making a typo, return a `Result`.

### `todo!`: Not Written Yet, but It Will Be

```rust,editable
fn load_users() -> Vec<String> {
    vec![String::from("Ming")]
}

fn send_email(user: &str) -> Result<(), String> {
    todo!("once we've chosen a mail service")
}

fn main() {
    println!("{:?}", load_users());
}
```

`send_email` promises to return a `Result`, but the body returns nothing at all, and it still compiles. This lets you decide what all the functions look like first, make sure that they fit together, and then fill them in one by one. It's very handy when designing a program.

Why does this work? Because the program stops as soon as it reaches `todo!()`, which never really hands over a value, so it makes sense wherever any type is expected.

### `unimplemented!`: Not Done

It's almost the same as `todo!`, but without a promise to do it later. For example, a `trait` may require a certain method that makes no sense for this type.

### `unreachable!`: We Can't Possibly Get Here

```rust,editable
fn main() {
    let n: i32 = 17;
    let kind = match n.rem_euclid(3) {
        0 => "divisible",
        1 => "remainder 1",
        2 => "remainder 2",
        _ => unreachable!("dividing by 3 only leaves a remainder of 0, 1, or 2"),
    };
    println!("{}", kind);
}
```

(`rem_euclid` is a `%` whose result is never negative.)

We know that there can't be any other result, but the compiler only sees an `i32` and insists that we handle it. `unreachable!` says, "I'm sure we can't get here. If we really do, there's something wrong with my logic."

Still, if you can adjust your types so that impossible cases can't even be written, that's better than `unreachable!`, just like using an `enum` instead of a number.

## Recap

- All four panic; the difference is in what they want to say.
- `panic!`: something is seriously wrong. `todo!`: not written yet.
- `unimplemented!`: not done. `unreachable!`: we shouldn't be able to get here.
- `todo!()` can go wherever any type is expected, which is great for sketching out the structure first.
