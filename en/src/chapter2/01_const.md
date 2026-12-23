# `const`

## Goal of This Episode

Give a name to a value that never changes.

## Main Text

```rust,editable
const MAX_SCORE: i32 = 100;

fn main() {
    let score = 95;
    println!("Scored {} out of {}", score, MAX_SCORE);
}
```

`const` declares a **constant**: its value is settled when the program is compiled, and it never changes no matter how long the program runs.

"But a variable without `mut` can't be changed either, can it?" True, but there are a few differences:

| | `let` | `const` |
|---|---|---|
| When is the value settled? | When the program reaches that line | At compile time |
| Type | Can usually be left out | **Must be written** |
| Can it go outside `main`? | No | Yes |
| Can it take `mut`? | Yes | No |
| Naming convention | Lowercase: `max_score` | All capitals: `MAX_SCORE` |

Since the value has to be settled at compile time, something the user types in can't go into a `const`.

The naming convention isn't mandatory. Your program still compiles if you ignore it, but the compiler gives you a warning. When everyone follows the same convention, a name in all capitals tells you at once that it's a constant.

### Why Give a Number a Name?

Compare these two lines:

```rust,ignore
if score > 100 { ... }
if score > MAX_SCORE { ... }
```

In the first line, the reader has to guess what 100 means; the second explains itself. And if the maximum score changes to 150 one day, you only have to change the line that declares it.

## Recap

- `const NAME: Type = value;` declares a constant, and the type can't be left out.
- A constant's value is settled at compile time, and it can go outside `main`.
- By convention, constants are named in all capitals with underscores.
- Giving meaningful numbers a name makes a program easier to read and easier to change.
