# Type Aliases

## Goal of This Episode

Give a long type a short name.

## Main Text

With types wrapped in types, they can get quite long. You can use `type` to create an alias:

```rust,editable
type Grid = Vec<Vec<i32>>;

fn total(grid: &Grid) -> i32 {
    let mut sum = 0;
    for row in grid {
        for n in row {
            sum += n;
        }
    }
    sum
}

fn main() {
    let grid: Grid = vec![vec![1, 2, 3], vec![4, 5, 6]];
    println!("{}", total(&grid)); // 21
}
```

`Grid` and `Vec<Vec<i32>>` are **the same type**, and either name can be used in place of the other.

An alias can have type parameters too:

```rust,noplayground
type Pair<T> = (T, T);
#
# fn main() {
#     let _p: Pair<i32> = (1, 2);
# }
```

### An Alias Doesn't Check Anything for You

```rust,editable
type Meters = f64;
type Feet = f64;

fn main() {
    let a: Meters = 3.0;
    let b: Feet = a; // This compiles!
    println!("{}", b);
}
```

Both are just aliases of `f64`, so nobody will stop you from mixing them. If you want the compiler to tell meters from feet, use `struct Meters(f64)` from Chapter 3, Episode 6. That's a genuinely new type.

## Recap

- `type NewName = Type;` creates an alias, which can have type parameters.
- An alias is exactly the same type as the original; it's just easier to read.
- To have the compiler distinguish values with different meanings, use a newtype, not an alias.
