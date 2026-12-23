# 預設參數

## 本集目標

看懂 `trait Add<Rhs = Self>` 的等號。

## 正文

這裡的「預設參數」說的是**泛型參數**的預設值。（Rust 的函數參數沒有預設值。）

```rust,editable
#[derive(Debug)]
struct Response<T = String> {
    status: u16,
    body: T,
}

fn main() {
    let a: Response = Response { status: 200, body: String::from("你好") };
    let b: Response<i32> = Response { status: 200, body: 42 };
    println!("{:?} {:?}", a, b);
}
```

`T = String` 表示沒寫的時候就用 `String`。大部分情況都用同一種型別時，可以讓大家少寫一點。

### 用在 `trait` 上

標準庫裡最常見的是這個：

```rust,ignore
trait PartialEq<Rhs = Self> {
    fn eq(&self, other: &Rhs) -> bool;
}
```

`Rhs` 是 right-hand side，也就是 `==` 右邊的型別。平常都是和自己同型別的比較，所以預設是 `Self`，我們只要寫 `impl PartialEq for Point`。

真的想和別的型別比較時，還是可以指定：

```rust,editable
struct Money(i32);

impl PartialEq<i32> for Money {
    fn eq(&self, other: &i32) -> bool {
        self.0 == *other
    }
}

fn main() {
    println!("{}", Money(100) == 100); // true
}
```

### 規則

- 有預設值的要放在後面：`struct Pair<A, B = A>`。
- `const` 泛型也可以有預設值：`struct Buffer<const N: usize = 1024>`。
- 可以用在 `struct`、`enum`、`trait` 和型別別名，**不能**用在函數上。

有一點容易誤會：預設值是在**寫型別**的時候使用，例如 `let a: Response`。如果沒有標註型別，Rust 還是會先從值推斷。

## 重點整理

- 泛型參數可以用 `=` 給預設值，沒寫就用它。
- `Rhs = Self` 表示預設和自己同型別運算。
- 函數的泛型參數不能有預設值。
