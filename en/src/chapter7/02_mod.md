# `mod`

## Goal of This Episode

Put related code in the same module.

## Main Text

```rust,editable
mod temperature {
    pub fn to_fahrenheit(c: f64) -> f64 {
        c * 1.8 + 32.0
    }

    pub fn to_celsius(f: f64) -> f64 {
        (f - 32.0) / 1.8
    }
}

mod length {
    pub fn to_feet(m: f64) -> f64 {
        m * 3.28
    }
}

fn main() {
    println!("{}", temperature::to_fahrenheit(100.0));
    println!("{}", temperature::to_celsius(212.0));
    println!("{}", length::to_feet(10.0));
}
```

`mod` is short for module, and it's used much like a folder. To use something inside from the outside, write `module::name`. It's the same as the `std::fmt::Display` we've been using all along; the standard library is organized with `mod` too.

### `pub`

Things in a module are **private by default**, and only insiders can use them. To let the outside use something, put `pub` (public) in front. If you remove the `pub` from `to_fahrenheit`, `main` can no longer call it. The full rules come later.

### Modules inside Modules

```rust,editable
mod shop {
    pub mod drinks {
        pub fn tea() -> i32 {
            30
        }
    }

    pub mod food {
        pub fn cake() -> i32 {
            80
        }
    }
}

fn main() {
    println!("{}", shop::drinks::tea() + shop::food::cake());
}
```

Every level has to be `pub` for the outside to be able to walk in.

Besides sorting things into categories, modules have another benefit: different modules can contain the same names. `drinks::list` and `food::list` don't conflict.

## Recap

- `mod name { ... }` creates a module; use what's inside with `module::name`.
- Things in a module are private by default, and need `pub` to be used from outside.
- Modules can be nested.
