# Scope

## Goal of This Episode

Understand where a variable is valid, and why you can't use it once you've left the braces.

## Main Text

### Braces Are Like a Room

The area enclosed by a pair of braces `{}` is called a **scope**. Braces don't have to belong to `main` or `if`; you can also write them on their own. A variable created inside disappears once you leave the braces:

```rust,compile_fail
fn main() {
    {
        let y = 10;
        println!("{}", y); // Fine, we're still in the room
    }
    println!("{}", y); // Error: there's no y out here
}
```

The compiler says it can't find `y`. It's like leaving a chair in a room: once you walk out into the hallway, you can't see it anymore.

The other way around works. From inside, you can see what's outside:

```rust,editable
fn main() {
    let x = 5;
    {
        let y = 10;
        println!("{}", x + y); // 15
    }
    println!("{}", x); // 5
}
```

### The Braces of an `if` Are a Scope Too

```rust,compile_fail
fn main() {
    if 3 > 1 {
        let message = "It's true";
    }
    println!("{}", message); // Error: message is already gone
}
```

This makes sense when you think about it. If the condition were false, `message` would never have been created, so what would there be to print?

### This Is a Good Thing

Once a program grows, it may have hundreds of variables. Scopes let you read with confidence: if a variable was created inside a pair of braces, you don't have to worry about anyone outside using it.

This rule will become even more important later. In Chapter 4, Episode 1, you'll see that "a variable leaves its scope" is exactly how Rust knows when it's time to clean up.

## Recap

- A pair of braces `{}` encloses a **scope**.
- A variable created inside can't be used after you leave the braces.
- The inside can use variables from the outside, but the outside can't use variables from the inside.
- The braces of an `if` are a scope too.
