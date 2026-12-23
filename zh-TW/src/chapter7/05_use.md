# `use`

## 本集目標

掌握 `use` 的各種寫法。

## 正文

### 路徑從哪裡開始？

- `crate::`：從自己這個 `crate` 的最上層開始。
- `super::`：從上一層模組開始。
- `self::`：從目前的模組開始，通常可以省略。
- `某個名字::`：從目前的模組裡找，或是別人的 `crate`，例如 `rand::`、`std::`。

```rust,editable
mod price {
    pub fn base() -> i32 {
        100
    }

    pub mod sale {
        pub fn half() -> i32 {
            super::base() / 2 // 上一層的 base
        }

        pub fn same() -> i32 {
            crate::price::base() // 從最上層走下來
        }
    }
}

fn main() {
    println!("{} {}", price::sale::half(), price::sale::same());
}
```

如果自己的模組剛好和別人的 `crate` 同名，可以在前面加 `::`，例如 `::rand::random_range`，表示要用外面的那一個。

### 一次帶很多個

```rust,editable
use std::fmt::{self, Debug, Display};

fn show<T: Debug + Display>(x: T) {
    println!("{:?} / {}", x, x);
}

struct Tag;

impl fmt::Display for Tag {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "標籤")
    }
}

fn main() {
    show("你好");
    println!("{}", Tag);
}
```

大括號裡的 `self` 代表 `std::fmt` 本身。

### 換個名字：`as`

兩個東西同名時，不能都用原名帶進來，可以取別名：

```rust,editable
use std::fmt::Result as FmtResult;

struct Tag;

impl std::fmt::Display for Tag {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> FmtResult {
        write!(f, "標籤")
    }
}

fn main() {
    let r: Result<i32, String> = Ok(1); // 原本的 Result 不受影響
    println!("{} {:?}", Tag, r);
}
```

另一種方法是只帶到上一層，寫 `fmt::Result`，讀的人也比較看得出來是哪一個。

### 全部帶進來：`*`

`use shop::*;` 會帶進 `shop` 裡所有公開的東西。很方便，但讀的人看不出某個名字是從哪裡來的，所以平常少用。例外是下一集的測試，和某些 `crate` 特別準備的 `prelude` 模組。

### 帶進 `enum` 的變體

```rust,editable
enum Direction {
    Left,
    Right,
}

use Direction::{Left, Right};

fn main() {
    for d in [Left, Right] {
        match d {
            Left => println!("左"),
            Right => println!("右"),
        }
    }
}
```

`Some`、`None`、`Ok`、`Err` 可以直接用，就是因為 prelude 做了這件事。

### `use` 也有作用域

`use` 可以寫在函數裡，只在那裡有效。

## 重點整理

- `crate::` 從最上層開始，`super::` 從上一層開始。
- `use a::{b, c}` 一次帶進多個，`{self, ...}` 包含模組本身。
- `as` 可以取別名，避免同名衝突。
- `*` 帶進所有公開的東西，平常少用。
