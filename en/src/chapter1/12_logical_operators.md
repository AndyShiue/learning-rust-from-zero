# Logical Operators

## Goal of This Episode

Combine several conditions into one.

## Main Text

"At least 18 **and** a student", "a weekend **or** a public holiday", "**not** raining": in code, these are written with three symbols, `&&`, `||`, and `!`.

### `&&`: And

The result is `true` only when **both** sides are `true`:

```rust,editable
fn main() {
    let age = 24;
    let is_student = true;

    if age >= 18 && is_student {
        println!("An adult student");
    }
}
```

Change `age` to 15, or `is_student` to `false`, and nothing gets printed.

### `||`: Or

The result is `true` as long as **at least one side** is `true`. Both sides being `true` counts too:

```rust,editable
fn main() {
    let is_weekend = false;
    let is_holiday = true;

    if is_weekend || is_holiday {
        println!("Day off!");
    }
}
```

### `!`: Not

This swaps `true` and `false`:

```rust,editable
fn main() {
    let raining = false;

    if !raining {
        println!("Let's go for a walk!");
    }
}
```

You can read `!raining` as "it's not raining".

### Add Parentheses When Mixing Them

`&&` goes before `||`, much as multiplication goes before addition. Rather than memorizing the order, just add parentheses:

```rust,editable
fn main() {
    let is_member = false;
    let has_ticket = true;
    let is_open = true;

    if (is_member || has_ticket) && is_open {
        println!("Come on in");
    }
}
```

## Recap

- `&&` (and): `true` only if both sides are `true`.
- `||` (or): `true` if at least one side is `true`.
- `!` (not): swaps `true` and `false`.
- Add parentheses when mixing them, so the meaning is clear.
