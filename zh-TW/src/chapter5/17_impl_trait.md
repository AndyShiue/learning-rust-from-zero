# `impl Trait` 語法

## 本集目標

用更短的方式寫「某個有這種能力的型別」。

## 正文

### 放在參數

```rust,editable
use std::fmt::Display;

fn show(x: impl Display) {
    println!("【{}】", x);
}

fn main() {
    show(42);
    show("你好");
}
```

`x: impl Display` 就是「某個有 `Display` 的型別」。它幾乎等於 `fn show<T: Display>(x: T)`，只是不替型別取名字。

因為沒有名字，兩個 `impl Display` 之間就沒有關係：

- `fn f(a: impl Display, b: impl Display)`：兩個可以是**不同**的型別。
- `fn f<T: Display>(a: T, b: T)`：兩個必須是**相同**的型別。

需要說「這兩個一樣」時，還是得取名字。

### 放在回傳值

意思就不太一樣了：

```rust,editable
use std::fmt::Display;

fn today() -> impl Display {
    format!("{} 月 {} 日", 12, 25)
}

fn main() {
    println!("今天是{}", today());
}
```

「我會給你一個可以印出來的東西，但不告訴你實際上是什麼。」呼叫的人只能使用 `Display` 的能力，不能把它當成 `String`。

這有兩個用途：

- **保留修改的空間**：以後改成回傳別的型別，呼叫的人不受影響。
- **名字太長或寫不出來**：第 6 章的閉包和迭代器會遇到。

誰決定型別也不同。放在參數時，由**呼叫的人**決定；放在回傳值時，由**函數**決定，而且只能是同一種型別，不能有時候回傳 `i32`，有時候回傳 `String`。

## 重點整理

- 參數寫 `impl 某trait`，是泛型的簡寫，每一個都是獨立的型別。
- 回傳值寫 `impl 某trait`，會隱藏實際的型別，只承諾能力。
- 回傳的實際型別只能有一種。
