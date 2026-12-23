# `From<T>` / `Into<T>`

## 本集目標

用標準的方式在型別之間轉換。

## 正文

`From<T>` 的意思是「可以**從** `T` 做出來」：

```rust,editable
struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 1.8 + 32.0)
    }
}

fn main() {
    let f = Fahrenheit::from(Celsius(100.0));
    println!("{}", f.0); // 212

    let f: Fahrenheit = Celsius(37.0).into();
    println!("{}", f.0);
}
```

看看 `Fahrenheit::from(...)` 的樣子，是不是很眼熟？`String::from("你好")` 就是這個：`String` 實作了 `From<&str>`。

### `Into`：反過來說

`Fahrenheit::from(c)` 和 `c.into()` 做的是同一件事，只是從不同的角度說：

- `from`：「華氏，請**從**這個攝氏做出來。」
- `into`：「攝氏，請**變成**華氏。」

我們只寫了 `From`，`into` 是自動送的，又是一個 blanket implementation。所以永遠只要實作 `From`。

用 `into()` 時，要讓 Rust 知道目標是什麼，例如標註變數的型別。

### 讓參數更好用

```rust,editable
struct Robot {
    name: String,
}

impl Robot {
    fn new(name: impl Into<String>) -> Self {
        Self { name: name.into() }
    }
}

fn main() {
    let a = Robot::new("小鐵");
    let b = Robot::new(String::from("小銅"));
    println!("{} {}", a.name, b.name);
}
```

`impl Into<String>` 是「任何可以變成 `String` 的東西」，所以 `&str` 和 `String` 都能直接傳。這種寫法在別人的函式庫（寫好給大家使用的程式碼）裡很常見。

### 可能失敗的轉換

`i32` 變 `i64` 一定裝得下，反過來就不一定。可能失敗的轉換用 `TryFrom` 和 `TryInto`，它們會給你 `Result`：

```rust,editable
fn main() {
    let small: i64 = i64::from(300);
    println!("{}", small);

    println!("{:?}", u8::try_from(200)); // Ok(200)
    println!("{:?}", u8::try_from(300)); // 失敗：u8 最多到 255
}
```

和前面一樣，只要實作 `TryFrom`，就會自動得到 `TryInto`，可以寫成 `值.try_into()`。

### `?` 會自動幫你轉換錯誤

第 11 集說過，`?` 的錯誤型別要對得上。更精確地說，遇到 `Err(e)` 時，`?` 會先對 `e` 呼叫 `From`，再 return。所以只要替自己的錯誤型別實作 `From`，就不用手動轉換：

```rust,editable
#[derive(Debug)]
enum MyError {
    NotANumber,
    Negative,
}

impl From<std::num::ParseIntError> for MyError {
    fn from(_: std::num::ParseIntError) -> Self {
        MyError::NotANumber
    }
}

fn parse_age(text: &str) -> Result<i32, MyError> {
    let age = text.parse::<i32>()?; // 失敗時自動變成 MyError
    if age < 0 {
        return Err(MyError::Negative);
    }
    Ok(age)
}

fn main() {
    println!("{:?}", parse_age("20"));
    println!("{:?}", parse_age("二十"));
    println!("{:?}", parse_age("-5"));
}
```

`ParseIntError` 是 `parse::<i32>()` 失敗時的錯誤型別。

## 重點整理

- 實作 `From<A> for B`，就能用 `B::from(a)`，也自動得到 `a.into()`。
- 永遠實作 `From`，不用自己寫 `Into`。
- 可能失敗的轉換用 `TryFrom`、`TryInto`，結果是 `Result`。
- `?` 會用 `From` 自動轉換錯誤的型別。
