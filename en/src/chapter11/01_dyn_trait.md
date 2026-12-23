# `dyn Trait` Basics

## Goal of This Episode

Put things together that have different types but the same ability.

## Main Text

Suppose a system can notify users in many ways:

```rust,compile_fail
trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
struct Sms;

impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("Sending mail: {}", message);
    }
}

impl Notifier for Sms {
    fn send(&self, message: &str) {
        println!("Sending a text: {}", message);
    }
}

fn main() {
    let all = vec![Email, Sms]; // Error: the types are different
}
```

Everything in a `Vec` must have the same type. Generics can't help either, because the `T` in `Vec<T>` can only stand for one type.

But we don't care at all what they really are, only whether they "can `send`". This is where `dyn Trait` comes in:

```rust,editable
trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
struct Sms {
    phone: String,
}

impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("Sending mail: {}", message);
    }
}

impl Notifier for Sms {
    fn send(&self, message: &str) {
        println!("Sending a text to {}: {}", self.phone, message);
    }
}

fn main() {
    let all: Vec<Box<dyn Notifier>> = vec![
        Box::new(Email),
        Box::new(Sms { phone: String::from("0912-345-678") }),
    ];

    for n in &all {
        n.send("The system is going down for maintenance");
    }
}
```

`dyn Notifier` means "some type that has `Notifier`, but I don't know which one". dyn stands for dynamic.

### Why Does It Go in a `Box`?

`Email` and `Sms` have different sizes, so `dyn Notifier` has no fixed size. Like `str`, it's a DST. It can only be behind a pointer: `Box<dyn Notifier>`, `&dyn Notifier`, `Rc<dyn Notifier>`, or `Arc<dyn Notifier>`.

### How Does It Know Which One to Call?

`&dyn Notifier` is a fat pointer too, and it has two things inside:

```ignore
n
|-- address of the data ----> Sms { phone: ... }
+-- table of the methods ---> where the send of Sms is
```

This table is called a **vtable**. When `n.send(...)` is called, the program first looks in the table and then jumps to the right function. This is called **dynamic dispatch**: which one to call is decided only at run time.

Generics, by contrast, use **static dispatch**. When `fn f<T: Notifier>(n: &T)` is called with `Email` and `Sms`, the compiler generates two functions, one for each type, so it's all decided at compile time. This process is called **monomorphization**.

| | Generics / `impl Trait` | `dyn Trait` |
|---|---|---|
| When it's decided | Compile time | Run time |
| Speed | Faster | One extra table lookup each time |
| Mixing different types | No | Yes |
| Generated program | One copy per type, so it's bigger | Just one copy |

Use generics first in general, and `dyn` when you need to mix different types. Looking things up in the table is actually very fast too, so don't worry too much about it.

### Returning Different Types

`-> impl Trait` from Chapter 5, Episode 17 can only return one type. To return different types depending on the situation, use `Box<dyn Trait>`:

```rust,editable
fn make_op(name: &str) -> Box<dyn Fn(i32) -> i32> {
    if name == "double" {
        Box::new(|x| x * 2)
    } else {
        Box::new(|x| x + 1)
    }
}

fn main() {
    println!("{}", make_op("double")(10)); // 20
    println!("{}", make_op("other")(10));  // 11
}
```

Every closure has its own unique type, so you need `dyn Fn` to put them together.

### Couldn't We Use an `enum`?

We could. If **the kinds are fixed and entirely up to you**, an `enum` is usually better, and `match` will check whether you've missed any. If you want to **let others add new kinds**, for example when you're writing a library and others want to add their own ways to notify people, you need `dyn Trait`.

### The Hidden Lifetime

`Box<dyn Trait>` is actually shorthand for `Box<dyn Trait + 'static>`, which means it can't contain borrows that will expire. If you really need to put something borrowed in it, write `Box<dyn Trait + 'a>`:

```rust,editable
trait Describe {
    fn describe(&self) -> String;
}

struct Label<'a>(&'a str);

impl Describe for Label<'_> {
    fn describe(&self) -> String {
        format!("Label: {}", self.0)
    }
}

fn make<'a>(text: &'a str) -> Box<dyn Describe + 'a> {
    Box::new(Label(text))
}

fn main() {
    let s = String::from("fragile");
    println!("{}", make(&s).describe());
}
```

Take away the `+ 'a`, and it no longer compiles. When the compiler says that `'static` is required, this is often the reason.

### Converting to a Supertrait

If you have `trait Pet: Animal`, then a `&dyn Pet` can be used directly as a `&dyn Animal`, because anything with `Pet` must have `Animal`. This is called **trait upcasting**.

## Recap

- `dyn Trait` is "some type that has this `trait`", and lets you put different types together.
- It has no fixed size, so it has to go behind a pointer such as `Box` or `&`.
- Calls look up the vtable to decide which function to use, which is called dynamic dispatch.
- Use an `enum` when the kinds are fixed, and `dyn Trait` to let others extend them.
