# `dyn Trait` 基礎

## 本集目標

把不同型別、但有相同能力的東西放在一起。

## 正文

假設一個系統可以用很多種方式通知使用者：

```rust,compile_fail
trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
struct Sms;

impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("寄信：{}", message);
    }
}

impl Notifier for Sms {
    fn send(&self, message: &str) {
        println!("傳簡訊：{}", message);
    }
}

fn main() {
    let all = vec![Email, Sms]; // 錯誤：型別不同
}
```

`Vec` 裡的東西必須是同一種型別。泛型也幫不上忙，因為 `Vec<T>` 的 `T` 只能代表一種。

可是我們根本不在乎它們實際上是什麼，只在乎「能不能 `send`」。這時候用 `dyn Trait`：

```rust,editable
trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
struct Sms {
    phone: String,
}

impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("寄信：{}", message);
    }
}

impl Notifier for Sms {
    fn send(&self, message: &str) {
        println!("傳簡訊到 {}：{}", self.phone, message);
    }
}

fn main() {
    let all: Vec<Box<dyn Notifier>> = vec![
        Box::new(Email),
        Box::new(Sms { phone: String::from("0912-345-678") }),
    ];

    for n in &all {
        n.send("系統要維修了");
    }
}
```

`dyn Notifier` 的意思是「某個有 `Notifier` 的型別，但我不知道是哪個」。dyn 是 dynamic（動態）的意思。

### 為什麼要放在 `Box` 裡？

`Email` 和 `Sms` 的大小不同，所以 `dyn Notifier` 沒有固定的大小，和 `str` 一樣是 DST。只能放在指標後面：`Box<dyn Notifier>`、`&dyn Notifier`、`Rc<dyn Notifier>`、`Arc<dyn Notifier>`。

### 它怎麼知道要呼叫哪一個？

`&dyn Notifier` 也是胖指標，裡面有兩個東西：

```ignore
n
|-- 資料的位址 ---> Sms { phone: ... }
+-- 方法的表格 ---> Sms 的 send 在哪裡
```

這個表格叫做 **vtable**。呼叫 `n.send(...)` 時，程式先查表格，再跳到正確的函數。這叫做**動態分派**（dynamic dispatch）：執行時期才決定要呼叫誰。

相對地，泛型是**靜態分派**。`fn f<T: Notifier>(n: &T)` 被 `Email` 和 `Sms` 呼叫時，編譯器會產生兩份函數，一份給一種型別，編譯時期就決定好了。這個過程叫做 **monomorphization**（單態化）。

| | 泛型 / `impl Trait` | `dyn Trait` |
|---|---|---|
| 什麼時候決定 | 編譯時期 | 執行時期 |
| 速度 | 比較快 | 每次要多查一次表格 |
| 混合不同型別 | 不行 | 可以 |
| 產生的程式 | 每種型別一份，比較大 | 只有一份 |

平常先用泛型，需要混合不同型別時再用 `dyn`。查表格其實也非常快，不用太擔心。

### 回傳不同的型別

第 5 章第 17 集的 `-> impl Trait` 只能回傳一種型別。要看情況回傳不同的，就用 `Box<dyn Trait>`：

```rust,editable
fn make_op(name: &str) -> Box<dyn Fn(i32) -> i32> {
    if name == "double" {
        Box::new(|x| x * 2)
    } else {
        Box::new(|x| x + 1)
    }
}

fn main() {
    println!("{}", make_op("double")(10)); // 20
    println!("{}", make_op("other")(10));  // 11
}
```

每個閉包都有自己獨特的型別，所以要用 `dyn Fn` 才能放在一起。

### 用 `enum` 也可以嗎？

可以。如果**種類是固定的，而且全部由你決定**，用 `enum` 通常更好，`match` 還會幫你檢查有沒有漏掉。如果要**讓別人增加新的種類**，例如你寫的是函式庫，別人想加上自己的通知方式，就要用 `dyn Trait`。

### 藏在裡面的生命週期

`Box<dyn Trait>` 其實是 `Box<dyn Trait + 'static>` 的簡寫，也就是裡面不能有會過期的借用。如果真的需要放借來的東西，要寫成 `Box<dyn Trait + 'a>`：

```rust,editable
trait Describe {
    fn describe(&self) -> String;
}

struct Label<'a>(&'a str);

impl Describe for Label<'_> {
    fn describe(&self) -> String {
        format!("標籤：{}", self.0)
    }
}

fn make<'a>(text: &'a str) -> Box<dyn Describe + 'a> {
    Box::new(Label(text))
}

fn main() {
    let s = String::from("易碎");
    println!("{}", make(&s).describe());
}
```

把 `+ 'a` 拿掉就不能編譯。看到編譯器說需要 `'static`，常常就是這個原因。

### 轉成上層的 `trait`

如果 `trait Pet: Animal`，那麼 `&dyn Pet` 可以直接當成 `&dyn Animal` 使用，因為有 `Pet` 的一定有 `Animal`。這叫做 **trait upcasting**。

## 重點整理

- `dyn Trait` 是「某個有這個 `trait` 的型別」，可以把不同型別放在一起。
- 它沒有固定大小，要放在 `Box`、`&` 等指標後面。
- 呼叫時查 vtable 決定要用哪個函數，這叫動態分派。
- 種類固定用 `enum`，要開放給別人擴充用 `dyn Trait`。
