# `trait` 簡介

## 本集目標

學會 `trait` 的基本用法，為接下來的 `Clone` 和 `Copy` 做準備。

## 正文

「可以複製」是一種**能力**：有些型別有，有些沒有。在 Rust 裡，能力用 `trait` 來描述。所以在談怎麼複製之前，要先認識它。

### 定義一種能力

`trait` 像一張**規格表**，寫著「有這種能力的型別，必須提供哪些功能」：

```rust,editable
trait Describe {
    fn describe(self) -> String;
}

struct Robot {
    battery: i32,
}

struct Door {
    is_open: bool,
}

impl Describe for Robot {
    fn describe(self) -> String {
        format!("機器人，電量 {}%", self.battery)
    }
}

impl Describe for Door {
    fn describe(self) -> String {
        if self.is_open {
            String::from("開著的門")
        } else {
            String::from("關著的門")
        }
    }
}

fn main() {
    println!("{}", Robot { battery: 80 }.describe());
    println!("{}", Door { is_open: false }.describe());
}
```

分成兩步：

1. **`trait Describe { ... }`** 定義規格：要有一個 `describe` 方法，交回 `String`。只寫簽名，用分號結尾，沒有內容。
2. **`impl Describe for Robot { ... }`** 說明 `Robot` 怎麼做到。少寫了規格要求的方法，就不能編譯。

比較一下兩種 `impl`：

- `impl Robot { ... }`：這些是 `Robot` 自己的方法。
- `impl Describe for Robot { ... }`：`Robot` 符合 `Describe` 這份規格，以下是它的做法。

用起來沒有差別，都是 `值.方法()`。

### `derive`：請編譯器代勞

有些 `trait` 的做法很固定，可以讓編譯器自動產生：

```rust,editable
#[derive(Debug, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 3, y: 7 };
    println!("{:?}", p);                       // Point { x: 3, y: 7 }
    println!("{}", p == Point { x: 3, y: 7 }); // true
}
```

在型別上面寫 `#[derive(...)]`，列出想要的能力：

- **`Debug`**：可以用 `{:?}` 印出來。第 2 章能這樣印 tuple 和陣列，就是因為標準庫已經替它們準備好了。
- **`PartialEq`**：可以用 `==` 和 `!=` 比較。預設的做法是每個欄位都相等才算相等。

第 3 章第 7 集遇到過自訂型別不能用 `==`，原因就是當時沒有這種能力。加上 `#[derive(PartialEq)]` 就行了，`struct` 和 `enum` 都可以。

Rust 自帶一大套現成的程式，不用另外安裝，叫做**標準庫**，`String` 和 `println!` 都是它提供的。標準庫已經定義好很多 `trait`，第 5 章會認識更多。現在先看和所有權最有關的兩個。

## 重點整理

- `trait` 描述一種能力，列出需要的方法。
- `impl 某trait for 某型別 { ... }` 讓型別擁有這種能力。
- `#[derive(...)]` 讓編譯器自動產生實作。
- `Debug` 讓型別可以用 `{:?}` 印，`PartialEq` 讓型別可以用 `==` 比較。
