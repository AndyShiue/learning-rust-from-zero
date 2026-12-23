# Associated `const`s

## Goal of This Episode

Give a type constants of its own.

## Main Text

There are many examples in the standard library. `i32::MAX`, for instance, is the largest number an `i32` can hold. Your own types can have them too:

```rust,editable
struct Player {
    hp: i32,
}

impl Player {
    const MAX_HP: i32 = 100;

    fn new() -> Self {
        Self { hp: Self::MAX_HP }
    }

    fn heal(&mut self, amount: i32) {
        self.hp = (self.hp + amount).min(Self::MAX_HP);
    }
}

fn main() {
    let mut p = Player::new();
    p.hp = 95;
    p.heal(20);
    println!("{} / {}", p.hp, Player::MAX_HP);
}
```

It's much the same as a `const` on the outside, except that the name belongs to `Player` and won't get mixed up with any other `MAX_HP`.

### In a `trait`

This lets each type provide its own value:

```rust,editable
trait Animal {
    const LEGS: u32;
    const NAME: &str = "some animal"; // Can have a default value
}

struct Dog;
struct Bird;

impl Animal for Dog {
    const LEGS: u32 = 4;
    const NAME: &str = "a dog";
}

impl Animal for Bird {
    const LEGS: u32 = 2;
}

fn introduce<A: Animal>() {
    println!("{} has {} legs", A::NAME, A::LEGS);
}

fn main() {
    introduce::<Dog>();
    introduce::<Bird>();
}
```

`introduce` doesn't receive any value, and knows what to print from the type alone.

That completes the list of things a `trait` can require: methods, associated functions, associated types, and associated `const`s.

## Recap

- You can put a `const` in an `impl` and get it with `Type::NAME`.
- A `trait` can require constants too, and give them default values.
