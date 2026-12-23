# `trait`s with Multiple Methods and Default Implementations

## Goal of This Episode

Write the shared part in the `trait` ahead of time.

## Main Text

A `trait` can require several methods, and it can also prepare a **default implementation** for some of them:

```rust,editable
trait Animal {
    fn name(&self) -> String;
    fn sound(&self) -> String;

    fn introduce(&self) -> String {
        format!("I'm a {}, {}!", self.name(), self.sound())
    }
}

struct Dog;
struct Cat {
    name: String,
}

impl Animal for Dog {
    fn name(&self) -> String {
        String::from("puppy")
    }
    fn sound(&self) -> String {
        String::from("woof")
    }
}

impl Animal for Cat {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn sound(&self) -> String {
        String::from("meow")
    }
    fn introduce(&self) -> String {
        String::from("(ignores you)")
    }
}

fn main() {
    println!("{}", Dog.introduce());
    println!("{}", Cat { name: String::from("Mimi") }.introduce());
}
```

`name` and `sound` end with a semicolon, so any type implementing the `trait` must provide them. `introduce` has braces, so you can leave it out and use the default, or replace it with your own version, as `Cat` does.

A default implementation can call the other methods of the same `trait`. We don't know yet what `name()` will be, but the specification guarantees that it's there.

This is a very common design: **ask for as little as possible, and offer a whole set of features in return**. In Chapter 6, `Iterator` only asks you to write one method, and gives you dozens for free.

When you read someone else's `trait`, look first for the methods without braces. Those are what an implementer really has to do.

## Recap

- A `trait` can have many methods.
- A method with braces has a default implementation; when implementing the `trait`, you may leave it out or override it.
- A default implementation can call other methods of the same `trait`.
