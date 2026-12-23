# Multi-parameter `trait`s

## Goal of This Episode

Give a `trait` type parameters too.

## Main Text

"Can be cloned" only concerns the type itself. But some abilities involve another type, such as "can be converted into **some other type**". For those, a `trait` can have type parameters:

```rust,editable
trait ConvertTo<T> {
    fn convert(&self) -> T;
}

struct Celsius(f64);

impl ConvertTo<f64> for Celsius {
    fn convert(&self) -> f64 {
        self.0
    }
}

impl ConvertTo<String> for Celsius {
    fn convert(&self) -> String {
        format!("{} degrees Celsius", self.0)
    }
}

fn main() {
    let c = Celsius(36.5);
    let number: f64 = c.convert();
    let text: String = c.convert();
    println!("{} / {}", number, text);
}
```

`ConvertTo<f64>` and `ConvertTo<String>` are like two different specifications, so `Celsius` can implement both.

By comparison, `Clone` has no parameters, so each type can only implement it once.

When we call `c.convert()`, both are possible, and Rust relies on the variable's type, `f64` or `String`, to decide which one to use.

The standard library has `trait`s like this. In the next episode, we'll look at the most commonly used pair.

## Recap

- `trait Name<T>` can have type parameters, to describe an ability that "involves another type".
- The same type can implement it once for each different `T`.
