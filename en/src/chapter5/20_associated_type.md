# Associated Types

## Goal of This Episode

Have a type inside a `trait` that "the implementer decides".

## Main Text

We'd like to define an ability shared by all kinds of containers: "give me the first element". The trouble is that every container has a different element type.

We could use the type parameters from two episodes ago and write `trait Container<T>`. But then the same container could be both a `Container<i32>` and a `Container<String>`. That makes no sense: the elements of a list of numbers are numbers, and there's only **one answer**.

This is where an **associated type** comes in:

```rust,editable
trait Container {
    type Item;

    fn first(&self) -> Option<&Self::Item>;
}

struct Numbers {
    data: Vec<i32>,
}

impl Container for Numbers {
    type Item = i32;

    fn first(&self) -> Option<&Self::Item> {
        self.data.first()
    }
}

fn main() {
    let n = Numbers { data: vec![10, 20] };
    println!("{:?}", n.first()); // Some(10)
}
```

- `type Item;` in the `trait`: "Whoever implements this must tell me what type the elements are."
- `type Item = i32;` in the `impl`: "My elements are `i32`s."
- `Self::Item`: uses that type in a signature.

### Which One Should You Use?

Think of a `trait` as a function: the type parameters in angle brackets are the **input**, and associated types are the **output**.

| | Type parameter `Trait<T>` | Associated type |
|---|---|---|
| Who decides | The user | The implementer |
| How many times one type can implement it | Once for each `T` | Only once |
| Example | `From<T>`: can be converted from many types | `Container`: has only one element type |

To decide, ask: "For one particular type, are there many reasonable answers, or just one?"

### Specifying It in a Bound

```rust,editable
# trait Container {
#     type Item;
#     fn first(&self) -> Option<&Self::Item>;
# }
#
# struct Numbers {
#     data: Vec<i32>,
# }
#
# impl Container for Numbers {
#     type Item = i32;
#     fn first(&self) -> Option<&Self::Item> {
#         self.data.first()
#     }
# }
#
use std::fmt::Display;

// The elements must be i32
fn first_or_zero(c: &impl Container<Item = i32>) -> i32 {
    match c.first() {
        Some(n) => *n,
        None => 0,
    }
}

// The elements can be anything, as long as they can be printed
fn show_first(c: &impl Container<Item: Display>) {
    if let Some(x) = c.first() {
        println!("The first one is {}", x);
    }
}

fn main() {
    let n = Numbers { data: vec![10, 20] };
    println!("{}", first_or_zero(&n));
    show_first(&n);
}
```

- `Container<Item = i32>`: `Item` must be exactly `i32`.
- `Container<Item: Display>`: `Item` must have `Display`.

In Chapter 6, `Iterator` uses an associated type to say "what it gives you each time", so you'll often see things like `Iterator<Item = i32>` there.

## Recap

- Write `type Item;` in the `trait`, and decide it with `type Item = Type;` when implementing.
- Use it with `Self::Item`.
- Use an associated type when a type has only one reasonable answer, and a type parameter when there are many.
- Bounds can be written as `Trait<Item = Type>` or `Trait<Item: SomeTrait>`.
