# Fully Qualified Syntax

## Goal of This Episode

Understand `<Dog as Animal>::name(&dog)`.

## Main Text

> Supplements Chapter 5.

### Two `trait`s with Methods of the Same Name

```rust,editable
trait Pilot {
    fn hello(&self);
}

trait Singer {
    fn hello(&self);
}

struct Human;

impl Pilot for Human {
    fn hello(&self) {
        println!("I'm a pilot");
    }
}

impl Singer for Human {
    fn hello(&self) {
        println!("I'm a singer");
    }
}

fn main() {
    let h = Human;
    // h.hello(); // Error: unclear which one
    Pilot::hello(&h);
    Singer::hello(&h);
    <Human as Pilot>::hello(&h);
}
```

`h.hello()` is actually shorthand. A method's first parameter is `self`, so it can also be written as an ordinary function call where you pass in `&h` yourself. Then you can say which `trait` you mean in front. (When there's only one `hello`, you can also write `Human::hello(&h)`, which you'll often see in other people's programs.)

Here are the three ways, from the simplest to the most complete:

```ignore
h.hello()                      let Rust find it
Pilot::hello(&h)               name the trait
<Human as Pilot>::hello(&h)    name the type and the trait
```

The last one is called **fully qualified syntax**. Read it as "treat `Human` as a `Pilot`, and use its `hello`".

### When There's No `self`

With `&h`, Rust can tell from its type that it's a `Human`. An associated function has no `self`, so there's no clue, and you have to write it in full:

```rust,editable
trait Pilot {
    fn job() -> String;
}

trait Singer {
    fn job() -> String;
}

struct Human;

impl Pilot for Human {
    fn job() -> String {
        String::from("flying planes")
    }
}

impl Singer for Human {
    fn job() -> String {
        String::from("singing")
    }
}

fn main() {
    println!("{}", <Human as Pilot>::job());
    println!("{}", <Human as Singer>::job());
}
```

### It's Used for Associated Types Too

```rust,editable
fn first(v: Vec<i32>) -> Option<<Vec<i32> as IntoIterator>::Item> {
    v.into_iter().next()
}

fn main() {
    println!("{:?}", first(vec![5, 6]));
}
```

`<Vec<i32> as IntoIterator>::Item` is "the `Item` of `Vec<i32>` when it's treated as an `IntoIterator`", which is `i32`. You wouldn't normally take such a roundabout route, but you'll often see it in generic code and in the compiler's messages.

When you see `<A as B>::c`, read it as "treat A as B, and use its c".

## Recap

- A method call can also be written as `Trait::method(&value)`.
- `<Type as Trait>::name` is the most complete form, for telling apart things with the same name.
- Associated functions without `self` and associated types are more likely to need the complete form.
