# Tuple `struct`s and Unit `struct`s

## Goal of This Episode

Meet two other kinds of `struct`: one whose fields have no names, and one with no fields at all.

## Main Text

### Tuple `struct`s

When the meaning of the fields is obvious, you can leave out their names:

```rust,editable
struct Color(u8, u8, u8);

fn main() {
    let orange = Color(255, 165, 0);
    println!("Red {} green {} blue {}", orange.0, orange.1, orange.2);
}
```

You take values out with `.0` and `.1` as with a tuple, but it has its own type name.

### Useful Even with a Single Field

```rust,compile_fail
struct Meters(f64);
struct Feet(f64);

fn build_wall(height: Meters) {
    println!("Building a wall {} meters high", height.0);
}

fn main() {
    build_wall(Meters(3.0));
    build_wall(Feet(3.0)); // Error: these are feet, not meters
}
```

Meters and feet are both an `f64` inside, but once they're wrapped in different types, you can't mix them up by accident. If the parameter were a plain `f64`, nobody would warn you about passing the wrong unit.

A `struct` that wraps a single value like this is often called a **newtype**. It's a classic example of using types to prevent mistakes.

### Unit `struct`s

A `struct` can also have no fields at all:

```rust,editable
struct Marker;

fn main() {
    let _m = Marker;
}
```

It carries no data, only a name. That looks useless for now, but after we learn about `trait`s in Chapter 4, Episode 5, we'll run into situations where "all we need is a type, not any data".

## Recap

- `struct Name(Type, ...);` is a tuple `struct`, whose values you take out with `.0` and `.1`.
- Wrapping a value in a new type keeps data with different meanings from being mixed up.
- `struct Name;` is a unit `struct`, which has no data.
- Even if the types inside are the same, a different name means a different type.
