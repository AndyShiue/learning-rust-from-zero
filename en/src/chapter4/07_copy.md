# `Copy`

## Goal of This Episode

Understand why integers don't move.

## Main Text

```rust,editable
fn main() {
    let a = 42;
    let b = a;
    println!("{} {}", a, b); // Both can be used
}
```

An `i32` is a keychain with only charms and no key. Copying it just means copying 4 bytes; there's no safe that could be returned twice, and it takes hardly any time. Since it's both safe and cheap, there's no reason to make the original variable invalid.

Types like this have a `trait` called `Copy`. Wherever a value would otherwise be moved, **a `Copy` type is automatically copied instead**.

### Which Types Are `Copy`?

- All integers and floating-point numbers, `bool`, and `char`.
- Tuples and arrays whose contents are all `Copy`, such as `(i32, bool)` and `[i32; 5]`.

`String` isn't, because it manages a safe. Neither is a tuple that contains a `String`.

That's why we never had any trouble passing integers around in the first three chapters.

### Your Own Types

If every field is `Copy`, you can add it with `derive`:

```rust,editable
#[derive(Debug, Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 1, y: 2 };
    let q = p; // Copied automatically
    println!("{:?} {:?}", p, q);
}
```

`Copy` must be written together with `Clone`. Something that can be copied automatically should of course be copyable by hand too.

If even one field isn't `Copy`, you can't add it; the compiler will stop you.

### `Copy` versus `Clone`

| | `Copy` | `Clone` |
|---|---|---|
| When does it happen? | Automatically, wherever a move would happen | When you write `.clone()` |
| What does it do? | Copies what's on the stack as it is | Up to the type; it may copy data on the heap |
| Who can have it? | Only types that need no cleanup | Most types |

### Don't Add It Just Because You Can

`Copy` is a promise. People who use your type will get used to "I can still use it after giving it away". If you add a `String` field one day and are forced to remove `Copy`, all the code that relied on automatic copying will break.

Types that will only ever be a few numbers, such as coordinates or colors, are good candidates. If you're not sure, add only `Clone` for now.

## Recap

- Where a move would otherwise happen, a `Copy` type is copied automatically, and the original variable can still be used.
- Numbers, `bool`, `char`, and tuples and arrays containing only these are all `Copy`.
- You can add `#[derive(Clone, Copy)]` to your own type if all its fields are `Copy`.
- It's hard to remove later, so add only `Clone` if you're not sure.
