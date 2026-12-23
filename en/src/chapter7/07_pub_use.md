# `pub use`

## Goal of This Episode

Let the outside see something different from how things are arranged inside.

## Main Text

Suppose you've organized your library very carefully into several levels of modules. But the people using it have to write a path as long as this:

```rust,ignore
use my_shop::drinks::hot::tea::GreenTea;
```

They only want `GreenTea`, and don't care how you've categorized it. `pub use` can open a door on the outer level:

```rust,editable
mod shop {
    mod drinks {
        pub mod hot {
            pub struct GreenTea;

            impl GreenTea {
                pub fn price(&self) -> i32 {
                    30
                }
            }
        }
    }

    pub use drinks::hot::GreenTea; // Make it public again at this level
}

use shop::GreenTea;

fn main() {
    println!("{}", GreenTea.price());
}
```

This is called a **re-export**. Notice that `drinks` has no `pub`, so the outside doesn't even know it exists.

The advantage is that the internal arrangement becomes a secret. If you ever want to move `GreenTea` to another module, you only change that one `pub use` line, and the people using it aren't affected at all.

### You Can Re-export Other People's `crate`s Too

If you write `pub use rand;` in `lib.rs`, others can use `my_crate::rand` without adding it themselves. This is a thoughtful thing to do when your functions take someone else's types as parameters, and it also makes sure that everyone uses the same version.

### You'll See This When Reading Documentation

The standard library uses this trick extensively. Many of the things you write as `std::something` are really defined elsewhere. So when you see two paths for the same type in documentation or source code, there's no need to be surprised.

You can only re-export something that you can already see and that is public enough. You can't use `pub use` to smuggle out someone else's private things.

## Recap

- `pub use path;` makes something public again at the current level.
- It lets users write short paths while hiding the internal structure.
- You can re-export things from other `crate`s too.
