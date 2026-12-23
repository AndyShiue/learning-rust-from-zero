# Function Parameters

## Goal of This Episode

Let a function receive data from the outside.

## Main Text

```rust,editable
fn print_total(price: i32, count: i32) {
    println!("{} dollars x {} = {} dollars", price, count, price * count);
}

fn main() {
    print_total(30, 5);
    print_total(120, 2);
}
```

`price` and `count` inside the parentheses are called **parameters**. When we call `print_total(30, 5)`, `price` is 30 and `count` is 5. Give the same function different values each time, and it does a different calculation.

What matters when passing values in is the **order**, not the names. `print_total(5, 30)` would mean 30 items at 5 dollars each.

### Parameter Types Must Be Written

```rust,compile_fail
fn print_total(price, count) { // Error: the types are missing
    println!("{}", price * count);
}
#
# fn main() {}
```

With `let`, the compiler can infer the type. With parameters, it won't, and that's on purpose. Parameters are an **agreement** between a function and the outside: anyone who wants to use the function should know what to give it from the first line alone, without reading the code inside.

If you pass the wrong type, or the wrong number of values, the compiler stops you.

### Parameters Are Only Valid Inside the Function

`price` and `count` are like variables created inside the function's braces, so the outside can't see them. Even if another function has variables with the same names, they have nothing to do with each other.

## Recap

- Parameters go inside the parentheses: `fn name(parameter: Type, ...)`.
- When you call the function, values are passed in by order.
- Parameters must have their types written out; that's the agreement between a function and whoever calls it.
