# `const` Generics

## Goal of This Episode

Let the length of an array be a generic parameter too.

## Main Text

`[i32; 3]` and `[i32; 5]` are different types. To write a function that accepts any length, you can use a slice, `&[i32]`. But what if you want to **return** an array of the same length? A slice can't do that, because it has already forgotten the length.

Besides a type, a generic parameter can also be a **value**:

```rust,editable
fn double_all<const N: usize>(a: [i32; N]) -> [i32; N] {
    let mut result = [0; N];
    for i in 0..N {
        result[i] = a[i] * 2;
    }
    result
}

fn main() {
    println!("{:?}", double_all([1, 2, 3])); // N is 3
    println!("{:?}", double_all([10, 20]));  // N is 2
}
```

`<const N: usize>` reads as "there's a `usize` called `N`, decided at compile time". When you call the function, Rust infers it from the length of the array.

If two parameters are both written as `[i32; N]`, that requires them to be **the same length**. Arrays of different lengths are stopped at compile time, with no need to check while running.

### Guaranteeing Sizes with Types

```rust,editable
#[derive(Debug)]
struct Matrix<const ROWS: usize, const COLS: usize> {
    data: [[f64; COLS]; ROWS],
}

impl<const R: usize, const C: usize> Matrix<R, C> {
    fn new() -> Self {
        Self { data: [[0.0; C]; R] }
    }

    fn transpose(&self) -> Matrix<C, R> {
        let mut result = Matrix::new();
        for r in 0..R {
            for c in 0..C {
                result.data[c][r] = self.data[r][c];
            }
        }
        result
    }
}

fn main() {
    let mut m = Matrix::<2, 3>::new();
    m.data[0][2] = 5.0;
    println!("{:?}", m.transpose());
}
```

Just from the signature of `transpose`, you know that transposing a 2×3 matrix gives a 3×2 one. If you get the sizes wrong, it won't even compile.

### Are Braces Needed?

When writing it directly in a turbofish, a single number or name doesn't need them, but an expression does:

```rust,editable
struct Grid;

impl Grid {
    const WIDTH: usize = 4;
}

fn zeros<const N: usize>() -> [u8; N] {
    [0; N]
}

fn main() {
    println!("{:?}", zeros::<3>());
    println!("{:?}", zeros::<{ 1 + 1 }>());
    println!("{:?}", zeros::<{ Grid::WIDTH }>()); // Needed when there's a :: too
}
```

You can also call a `const fn` inside the braces. For now, integers, `bool`, and `char` can be used as this kind of parameter.

## Recap

- `<const N: usize>` makes a value a generic parameter, most commonly for the length of an array.
- It lets a signature express how sizes are related, for the compiler to check.
- In a turbofish, expressions and paths with `::` need braces.
