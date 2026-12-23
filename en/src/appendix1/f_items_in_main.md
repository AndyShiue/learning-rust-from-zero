# `struct`s / `enum`s inside `fn`s

## Goal of This Episode

Know that types and functions can be defined inside functions, and that their order doesn't matter.

## Main Text

> Supplements Chapter 3.

```rust,editable
fn main() {
    let p = Point { x: 1, y: 2 };
    println!("{}", sum(p));

    struct Point {
        x: i32,
        y: i32,
    }

    fn sum(p: Point) -> i32 {
        p.x + p.y
    }
}
```

Two things are worth noticing:

1. A `struct` or a `fn` can be written inside a function, and then only that function can see it.
2. When they're used, their definitions are still **further down**, and that's fine too.

### Items and Statements

`struct`, `enum`, `fn`, `impl`, `trait`, `const`, and `use` are called **items**. They describe "what there is", and the compiler looks through all of them first, so their order doesn't matter. This is also why you can write `main` at the very beginning and put the functions it calls after it.

`let` is a **statement**. It describes "what to do now", and statements must go in order. So before you use a variable, you must `let` it first.

### A Function inside a Function Can't See Outside Variables

```rust,compile_fail
fn main() {
    let bonus = 10;

    fn add_bonus(x: i32) -> i32 {
        x + bonus // Error: can't see bonus
    }

    println!("{}", add_bonus(5));
}
```

Putting a `fn` inside only hides its name. It's just as independent as a function outside. When you need variables from outside, use a closure.

Normally, it's still the custom to write types outside. Only put small tools inside if a single function uses them.

## Recap

- Items such as `struct`, `enum`, and `fn` can be written inside a function, where only that function sees them.
- The order of items doesn't matter, but `let`s go in order.
- A `fn` inside a function can't use outside variables; a closure can.
