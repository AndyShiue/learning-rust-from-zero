# `trait` Bounds

## Goal of This Episode

Require a type parameter to have a certain ability.

## Main Text

```rust,compile_fail
fn make_two<T>(x: &T) -> (T, T) {
    (x.clone(), x.clone()) // Error: not every T has clone
}
#
# fn main() {}
```

`T` can be **any** type, including one without `Clone`, so the compiler won't let you call `clone`.

All you have to do is state the requirement:

```rust,editable
fn make_two<T: Clone>(x: &T) -> (T, T) {
    (x.clone(), x.clone())
}

fn main() {
    println!("{:?}", make_two(&5));
    println!("{:?}", make_two(&String::from("tea")));
}
```

`T: Clone` reads as "`T` must have `Clone`", and it's called a **`trait` bound**. It's like a contract that both sides must respect:

- For **whoever writes the function**: you can safely use the methods of `Clone`, but you can't assume any other ability.
- For **whoever calls it**: you can only pass in types that meet the condition.

So when something goes wrong, it's always clear who is responsible. When the compiler checks the body of the function, it only looks at the bounds, without waiting for someone to call it.

### It Works with Your Own `trait`s

```rust,editable
trait Area {
    fn area(&self) -> f64;
}

struct Square(f64);
struct Circle(f64);

impl Area for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Area for Circle {
    fn area(&self) -> f64 {
        3.14 * self.0 * self.0
    }
}

fn bigger_than<T: Area>(shape: &T, limit: f64) -> bool {
    shape.area() > limit
}

fn main() {
    println!("{}", bigger_than(&Square(2.0), 5.0)); // false
    println!("{}", bigger_than(&Circle(2.0), 5.0)); // true
}
```

`bigger_than` doesn't care whether it's a square or a circle, only whether its area can be calculated. If you add a triangle later, you won't have to change a single word of this function.

### Conditional `impl`

Bounds can also go on an `impl`:

```rust,editable
struct Pair<T> {
    first: T,
    second: T,
}

impl<T: Clone> Pair<T> {
    fn to_tuple(&self) -> (T, T) {
        (self.first.clone(), self.second.clone())
    }
}

fn main() {
    let p = Pair { first: 1, second: 2 };
    println!("{:?}", p.to_tuple());
}
```

"`Pair<T>` only has `to_tuple` when `T` has `Clone`." You can still create other `Pair`s; they just don't have this method.

You can also write bounds on the definition of a `struct` or an `enum`, but usually there's no need. Putting a bound on the `impl` or function that really uses it is less restrictive.

## Recap

- `<T: SomeTrait>` requires `T` to have that ability.
- Inside the function, you can only use the abilities guaranteed by the bounds.
- `impl<T: Clone> Pair<T>` adds methods only for the types that meet the condition.
