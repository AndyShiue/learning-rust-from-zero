# `macro_rules!`

## Goal of This Episode

Understand and write simple macros.

## Main Text

`println!` takes any number of arguments, and `vec![1, 2, 3]` lets you list the contents directly. Ordinary functions can't do these things. A macro isn't a function: before compilation, it first **replaces itself with another piece of code**.

```rust,editable
macro_rules! square {
    ($x:expr) => {
        $x * $x
    };
}

fn main() {
    println!("{}", square!(5));     // Becomes 5 * 5
    println!("{}", square!(2 + 1)); // 9
}
```

It's written much like a `match`: the left side is "what it looks like", and the right side is "what it's replaced with".

- `$x:expr`: catches an expression and calls it `$x`.
- The `$x` on the right is replaced with what was caught.

### What Can Be Caught?

| Kind | Catches |
|---|---|
| `expr` | An expression, such as `1 + 2` |
| `ident` | A name, such as `count` |
| `ty` | A type, such as `Vec<i32>` |
| `literal` | A value written directly, such as `5` or `"hello"` |
| `tt` | Any one small piece |

### Repetition

Catching many things is where macros are the most useful:

```rust,editable
macro_rules! my_vec {
    ($($x:expr),*) => {
        {
            let mut v = Vec::new();
            $(
                v.push($x);
            )*
            v
        }
    };
}

fn main() {
    let v = my_vec![1, 2, 3];
    println!("{:?}", v);
}
```

`$( ... ),*` means: "What's inside can be repeated many times, separated by commas." However many times the left side catches something, the `$( ... )*` on the right generates that many copies. So the code above becomes:

```rust,ignore
{
    let mut v = Vec::new();
    v.push(1);
    v.push(2);
    v.push(3);
    v
}
```

The real `vec!` is based on a similar idea. `*` means 0 or more times, `+` means 1 or more times, and `?` means 0 or 1 time.

### Writing Many `impl`s at Once

The most common reason to write your own macro is having lots of code that's almost the same:

```rust,editable
trait Name {
    fn name() -> &'static str;
}

macro_rules! impl_name {
    ($($t:ty => $s:literal),* $(,)?) => {
        $(
            impl Name for $t {
                fn name() -> &'static str {
                    $s
                }
            }
        )*
    };
}

impl_name! {
    i32 => "integer",
    f64 => "decimal",
    bool => "true or false",
}

fn main() {
    println!("{} {} {}", i32::name(), f64::name(), bool::name());
}
```

`$(,)?` allows an extra comma at the end. You decide the format of the left side, which is why it can use symbols like `=>`.

### Other Rules

- There can be many arms, separated by `;`, and the first match from top to bottom is used.
- You can call a macro with `()`, `[]`, or `{}`; it's only a matter of custom.
- A macro must be **defined before it's used**, so the order matters.
- To let other `crate`s use it, add `#[macro_export]` in front. In that case, if the macro uses something from your own `crate`, write `$crate::name` so that it can be found when others use the macro.

### If a Function Can Do It, Use a Function

Macros are harder to read, and their error messages are harder to understand. Only consider one when you need a variable number of arguments, or when you want to generate code such as `impl`s and `struct`s.

## Recap

- A macro replaces itself with another piece of code before compilation.
- `macro_rules!` describes it with "pattern => contents", and `$x:expr` catches a part.
- `$( ... ),*` handles things that repeat.
- If a function can solve it, don't use a macro.
