# Variance

## Goal of This Episode

Understand why some lifetimes can be shortened and others can't.

## Main Text

> Supplements the lifetimes in Chapter 5.

A reference that lives long can be used as one that lives for a short time:

```rust,ignore
&'static str → &'short str // Fine
```

This relationship of "can be used as another type" is called **subtyping**: `&'static str` is a subtype of `&'short str`. It's only a check at compile time, and no conversion really happens at run time.

So what if it's put inside another type? Can a `Vec<&'static str>` be used as a `Vec<&'short str>`? What about `&mut &'static str`? The answer depends. The rules for this are called **variance**.

### Can Be Shortened Along with It: Covariant

`&T`, `Box<T>`, `Vec<T>`, and `Option<T>` all can:

```rust,editable
fn show<'a>(words: Vec<&'a str>, last: &'a str) {
    println!("{:?} {}", words, last);
}

fn main() {
    let words: Vec<&'static str> = vec!["one", "two"];
    let last = String::from("three");
    show(words, &last); // Vec<&'static str> is used as a shorter one
}
```

If what's inside can be shortened, so can the whole thing. The direction is the same, so it's called **covariant**.

### Can't Change at All: Invariant

The `T` inside `&mut T` can't:

```rust,compile_fail
fn replace<'a>(slot: &mut &'a str, new: &'a str) {
    *slot = new;
}

fn main() {
    let mut word: &'static str = "always here";
    {
        let temp = String::from("gone in a moment");
        replace(&mut word, &temp); // Error
    }
    println!("{}", word);
}
```

There's nothing wrong with `replace` itself. The problem is in the call. If a `&mut &'static str` were allowed to be used as a `&mut &'short str`, the function would put a reference to `temp` into `word`. After the braces end, `temp` is gone, but `word` still thinks it's a `&'static str`, and has become a dangling reference.

With `&T`, you can only read, and there's no harm at all if what you read lives longer than you need. With `&mut T`, you can also **write**, and might put in something that doesn't live long enough. So wherever you can write, the type inside must be **exactly the same**, which is called **invariant**.

`Cell<T>`, `RefCell<T>`, and `Mutex<T>` are like this too, because with just a `&`, you can change the value inside.

### The Opposite Direction: Contravariant

For the **parameters** of a function, it's just the other way around:

```rust,editable
fn print_any(text: &str) {
    println!("{}", text);
}

fn main() {
    let f: fn(&'static str) = print_any;
    f("hello");
}
```

`print_any` can handle any `&str`, so it asks for very little. When you need "a function that can handle `&'static str`", you can certainly use it. The other way around, a function that can only handle `&'static str` can't be used to handle a short-lived `&str`.

The less a parameter asks for, the more useful the function is. The direction is the opposite of the usual one, so it's called **contravariant**. The **return value** of a function is covariant.

### Putting It in Order

| Type | The `T` inside |
|---|---|
| `&'a T`, `Box<T>`, `Vec<T>`, `Option<T>`, `*const T` | Covariant, can be shortened |
| `&'a mut T`, `Cell<T>`, `RefCell<T>`, `Mutex<T>`, `*mut T` | Invariant, can't change |
| `fn(T) -> U` | Contravariant in `T`, covariant in `U` |

The outer `'a` of both `&'a T` and `&'a mut T` can be shortened.

You don't need to memorize this. If the compiler says that two lifetimes don't match, and you feel that shortening clearly ought to work, first check whether there's a `&mut` or a `Cell` wrapped around it.

## Recap

- Variance describes whether a lifetime can still be shortened after its type is put inside another type.
- What can only be read is covariant, and what can be written to is invariant.
- The parameters of a function are contravariant.
