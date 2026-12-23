# `std::path`

## Goal of This Episode

Handle the locations of files in the right way.

## Main Text

The location of a file is called a **path**. It looks like just a piece of text, but different systems write it differently: Windows separates the parts with `\`, while macOS and Linux use `/`. It's easy to make mistakes if you glue pieces of text together yourself.

The standard library has dedicated types for this:

| Owned | Borrowed |
|---|---|
| `String` | `&str` |
| `Vec<T>` | `&[T]` |
| `PathBuf` | `&Path` |

It's the same relationship again. Like `str`, `Path` always appears as a reference.

```rust,editable
use std::path::{Path, PathBuf};

fn main() {
    let mut p = PathBuf::from("photos");
    p.push("2026");
    p.push("cat.jpg");
    println!("{}", p.display());

    let q = Path::new("photos").join("dog.png");
    println!("{}", q.display());
}
```

- `push`: adds one more level at the end, changing the `PathBuf` directly.
- `join`: produces a new `PathBuf` and leaves the original unchanged.

They automatically add the separator of the current system, so on Windows you'll see `\`.

To print one, use `.display()`. On some systems, file names aren't necessarily valid text, so there's no guarantee that they can be shown completely.

### Taking a Path Apart

```rust,editable
use std::path::Path;

fn main() {
    let p = Path::new("photos/2026/cat.jpg");
    println!("{:?}", p.file_name()); // Some("cat.jpg")
    println!("{:?}", p.file_stem()); // Some("cat")
    println!("{:?}", p.extension()); // Some("jpg")
    println!("{:?}", p.parent());    // Some("photos/2026")
}
```

They're all `Option`s, because there may be no extension and no level above.

The type of the file name you get is `&OsStr`, which is "the operating system's text". When you need a `&str`, call `.to_str()`. It returns an `Option`, because file names in the operating system aren't necessarily normal text. If you just want to print it for people to read, you can use `.to_string_lossy()`, which replaces the parts it can't understand with `�`.

### A Path Doesn't Mean the File Exists

Creating a `Path` just writes down a location, without looking at the disk. To check, use `p.exists()`, `p.is_file()`, or `p.is_dir()`.

## Recap

- `PathBuf` owns a path, and `&Path` borrows one.
- `push` and `join` connect paths with the correct separator.
- `file_name`, `extension`, and `parent` take a path apart and return an `Option`.
- Print one with `.display()`, and check whether it exists with `exists()`.
