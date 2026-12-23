# How Closure Kinds Are Inferred

## Goal of This Episode

Tell whether a closure is `Fn`, `FnMut`, or `FnOnce`.

## Main Text

We've never told Rust which kind a closure is. It decides by itself, by looking at **what the body does to the captured variables**:

| What the body does | Kind |
|---|---|
| Only reads, or captures nothing at all | `Fn` |
| Changes something | `FnMut` |
| Moves something out | `FnOnce` |

```rust,editable
fn main() {
    let name = String::from("Ming");
    let mut count = 0;
    let gift = String::from("cake");

    let greet = || println!("Hello, {}", name); // Fn: only reads
    let mut add = || count += 1; // FnMut: changes something
    let give = || gift; // FnOnce: moves it out

    greet();
    greet();
    add();
    add();
    println!("Giving away the {}", give());
    println!("{}", count);
}
```

### Doing Several Things

When a closure captures many variables, **the most demanding one decides**. If it reads `name` and also changes `count`, it's `FnMut`. It's the same as writing a method: if even one field has to change, you need `&mut self`.

### What Can Be Called Many Times Can Be Called Just Once

- An `Fn` closure can be called many times, so calling it once is fine, of course.
- The same goes for `FnMut`; it can be called just once.
- It doesn't work the other way around. `FnOnce` can't guarantee a second call.

So `retain` from Episode 2 can't accept a closure that moves something out:

```rust,compile_fail
fn main() {
    let label = String::from("removed");
    let mut log = Vec::new();
    let mut scores = vec![85, 42, 30];

    scores.retain(|s| {
        if *s < 60 {
            log.push(label); // Error: by the second call, label is already gone
        }
        *s >= 60
    });
}
```

`retain` has to ask about each element, but this closure can only answer once. Changing it to `label.clone()` makes it work.

## Recap

- The compiler decides the kind from the closure's body; you don't have to say it yourself.
- Only reading is `Fn`, changing is `FnMut`, and moving out is `FnOnce`.
- `Fn` can be used anywhere; `FnOnce` can only be used where it's called just once.
