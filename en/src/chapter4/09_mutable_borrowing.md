# Mutable Borrowing: `&mut`

## Goal of This Episode

Lend data to someone so that they can change it.

## Main Text

```rust,editable
fn add_eggs(list: &mut String) {
    list.push_str(", eggs");
}

fn main() {
    let mut list = String::from("milk");
    add_eggs(&mut list);
    println!("{}", list); // milk, eggs
}
```

`&mut` means "I'm lending you this, and you may change it". The reference you get is called a **mutable reference**, and its type is `&mut String`.

Compare this with the earlier `add_eggs`, which moved the list in and then gave it back. This time, nothing needs to be returned; the `list` in `main` gets changed directly.

To lend something out with `&mut`, you write `mut` in three places:

1. `let mut list`: the variable itself has to allow changes.
2. `&mut list`: when lending it, you say that it may be changed.
3. `list: &mut String`: the function declares that it will change it.

It looks wordy, but readers benefit. When they see `add_eggs(&mut list)`, they know that `list` may change without looking inside the function, and when they see `count(&list)`, they know that it certainly won't.

### Changing a Whole Value Takes a `*`

```rust,editable
fn double(n: &mut i32) {
    *n *= 2;
}

fn main() {
    let mut x = 21;
    double(&mut x);
    println!("{}", x); // 42
}
```

`n` is a reference, and `*n` is the integer it points to. `*n *= 2` means "multiply the integer that `n` points to by 2".

You don't need it when changing a field, because Rust follows the reference for you:

```rust,editable
struct Robot {
    battery: i32,
}

fn recharge(robot: &mut Robot) {
    robot.battery = 100;
}

fn main() {
    let mut robot = Robot { battery: 5 };
    recharge(&mut robot);
    println!("{}", robot.battery); // 100
}
```

## Recap

- `&mut value` lends a value out for someone else to change, giving a **mutable reference**.
- The variable must be `let mut`, and the parameter's type is written `&mut Type`.
- To change a whole value, write `*r = ...`; to change a field, you can write `r.field = ...` directly.
