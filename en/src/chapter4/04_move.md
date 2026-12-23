# Moves

## Goal of This Episode

Recognize when ownership changes hands.

## Main Text

```rust,compile_fail
fn main() {
    let a = String::from("shopping list");
    let b = a;
    println!("{}", a); // Error: a can't be used anymore
    println!("{}", b);
}
```

Run it and look at the two places the compiler points out. One is `let b = a;`, where the value is moved away. The other is `println!("{}", a)`, where it's used after being moved.

### Why Can't We Keep Both?

`let b = a;` hands the three numbers on the stack over to `b`, while the contents on the heap stay where they are:

```ignore
a ---+
     |
     +---> "shopping list" on the heap
     |
b ---+
```

If both `a` and `b` counted, they'd be pointing at the **same** space. Each would give it back on leaving the scope, so it would be given back twice. That's why Rust says that once the value has been handed to `b`, `a` is no longer valid. The keychain is in `b`'s hands now.

This is a **move**. It's cheap: no matter how long the string is, only those three numbers are moved.

### Passing a Value into a Function Is a Move Too

```rust,compile_fail
fn print_list(list: String) {
    println!("List: {}", list);
} // list goes out of scope here, and the string is cleaned up

fn main() {
    let a = String::from("shopping list");
    print_list(a);
    println!("{}", a); // Error: a was already given to print_list
}
```

A parameter is like a new variable inside the function, so passing `a` in is the same as `let list = a;`. When the function ends, `list` goes out of scope and the string is cleaned up with it.

### Handing a Value out of a Function Is a Move Too

```rust,editable
fn make_list() -> String {
    let list = String::from("milk");
    list
}

fn add_eggs(mut list: String) -> String {
    list.push_str(", eggs");
    list
}

fn main() {
    let list = make_list();
    let list = add_eggs(list);
    println!("{}", list); // milk, eggs
}
```

`make_list` hands ownership to its caller, so the string isn't cleaned up when the function ends. `add_eggs` takes the keychain, makes its change, and gives it back to you.

### Types You Define Yourself Move Too

```rust,compile_fail
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 1, y: 2 };
    let q = p;
    println!("{}", p.x); // Error: p has been moved away
    println!("{}", q.y);
}
```

There are only integers inside `Point`, with no safe to return, so why doesn't this work either? Because Rust's default is that **every type you define moves**, unless you explicitly say that it can be copied freely. We'll see how to say that later.

What about integers? After `let b = a;`, if `a` is an `i32`, you can go on using it. We'll explain that along with `Copy` as well.

## Recap

- Giving a value to another variable, passing it into a function, or returning it from a function all transfer ownership; this is a **move**.
- After a move, the original variable can't be used, or the same memory would be given back twice.
- A move only moves the part on the stack; the data on the heap stays put.
- Types you define yourself move by default too.
