# Function Pointers

## Goal of This Episode

Treat a function as a value: store it in a variable, or pass it to someone else.

## Main Text

```rust,editable
fn double(x: i32) -> i32 {
    x * 2
}

fn square(x: i32) -> i32 {
    x * x
}

fn apply_twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    let f: fn(i32) -> i32 = double;
    println!("{}", f(5)); // 10

    println!("{}", apply_twice(double, 3)); // 12
    println!("{}", apply_twice(square, 3)); // 81
}
```

What matters is whether there are parentheses:

- `double(5)`: **calls** the function and gets 10.
- `double`: the function **itself**, which can be stored in a variable or passed to another function.

Its type is written `fn(i32) -> i32`, meaning "a function that takes an `i32` and returns an `i32`", and is called a **function pointer**. As long as the parameter and return types are the same, it's the same type, whatever the function's name is and whatever it does.

`apply_twice` doesn't care what `f` is; it's only responsible for doing it twice. "What to do" is up to the caller.

Since it's a value, it can go into an array too:

```rust,editable
fn double(x: i32) -> i32 { x * 2 }
fn square(x: i32) -> i32 { x * x }

fn main() {
    let steps: [(&str, fn(i32) -> i32); 2] = [("double", double), ("square", square)];
    for (name, f) in steps {
        println!("{}: {}", name, f(7));
    }
}
```

### Its Limitation

A function can only use its own parameters; it can't see anyone else's local variables. Suppose we want to "add the number entered by the user", while `apply_twice` only passes in a single argument. There's nowhere to put that number. The closures in the next episode solve exactly this problem.

## Recap

- A function's name without parentheses is the function itself, which can be used as a value.
- Its type is written `fn(ParameterTypes) -> ReturnType`.
- A function can't use local variables from outside.
