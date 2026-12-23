# `async` Blocks

## Goal of This Episode

Create a `Future` on the spot, without writing a function.

## Main Text

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let task = async {
        println!("Inside the block");
        1 + 2
    };

    println!("Not started yet");
    let n = task.await;
    println!("{}", n);
}
```

`async { ... }` creates a `Future`, and its last expression is the value it gives when it completes. As with an `async fn`, it doesn't run if nobody pushes it.

It relates to `async fn` much as closures relate to functions: if you want to reuse it and give it a name, write an `async fn`; if it's only used once, right here, write an `async` block.

### `async move`

It's also like a closure in that it can use variables from outside, and borrows them by default. When handing it to someone else to run, you usually have to add `move` to take ownership:

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let name = String::from("Ming");

    let handle = tokio::spawn(async move {
        println!("Hi, {}", name);
        name.len()
    });

    println!("{}", handle.await.expect("The job failed"));
}
```

`tokio::spawn` is a lot like `thread::spawn`. The background job may outlive the current function, so it can't just borrow.

### `?` in an `async` Block

An `async` block is a scope of its own. `return` and `?` only leave this block, not the function outside:

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let result: Result<i32, std::num::ParseIntError> = async {
        let a: i32 = "10".parse()?;
        let b: i32 = "twenty".parse()?;
        Ok(a + b)
    }
    .await;

    println!("{:?}", result);
}
```

The type has to be written clearly on the outside, because an `async` block has nowhere to annotate a return type.

You can use a similar trick in an ordinary program: write a closure and call it immediately, `(|| { ... })()`, and the `?` inside will only leave the closure. But an ordinary closure can't pause, and you can't write `.await` in it, which is why an `async` block is needed here.

## Recap

- `async { ... }` creates a `Future` on the spot.
- `async move { ... }` takes the variables it uses, and often goes with `spawn`.
- `?` and `return` inside only leave the block.
