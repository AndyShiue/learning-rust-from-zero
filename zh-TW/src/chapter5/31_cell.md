# `Cell<T>`

## 本集目標

在只有 `&` 的情況下修改資料。

## 正文

有一個方法用 `&self`，看起來只是讀資料，但你想偷偷記錄它被呼叫了幾次：

```rust,compile_fail
struct Book {
    text: String,
    times_read: i32,
}

impl Book {
    fn read(&self) -> &str {
        self.times_read += 1; // 錯誤：&self 不能修改
        &self.text
    }
}
#
# fn main() {}
```

改成 `&mut self` 可以解決，但這樣一來，同一時間就只能有一個人讀這本書，只為了一個計數器，不太划算。

`Cell<T>` 提供另一條路：

```rust,editable
use std::cell::Cell;

struct Book {
    text: String,
    times_read: Cell<i32>,
}

impl Book {
    fn read(&self) -> &str {
        self.times_read.set(self.times_read.get() + 1);
        &self.text
    }
}

fn main() {
    let book = Book { text: String::from("從前從前"), times_read: Cell::new(0) };
    let a = &book;
    let b = &book;
    println!("{} {}", a.read(), b.read());
    println!("讀了 {} 次", book.times_read.get()); // 2
}
```

- `get()`：把值**複製**一份出來。
- `set(值)`：把新的值放進去。

`book` 沒有 `mut`，也只有 `&`，卻真的改到了。這種「外面看起來不能改，裡面卻可以改」的特性，叫做**內部可變性**（interior mutability）。

### 為什麼不會出問題？

借用規則禁止一邊看一邊改，是怕手上的參考落空。`Cell` 的做法是：**從來不把裡面的參考交給你**。`get` 給的是複製品，`set` 是整個換掉。既然沒有人拿著裡面的參考，換掉就不會影響到誰。

也因為 `get` 要複製，所以 `get` 只能用在 `Copy` 的型別，例如數字和 `bool`。`Cell<String>` 可以建立，也可以 `set`，但沒有 `get`。

`Cell` 沒有任何額外負擔，和直接讀寫一樣快。它只能在同一條執行緒裡使用。

順帶一提，第 29 集的 `Rc` 要在 `clone(&self)` 裡把計數加 1，手上也只有 `&`，用的正是 `Cell`。

## 重點整理

- `Cell<T>` 讓你在只有 `&` 時也能修改值。
- `get()` 複製出來，`set()` 換掉；`get` 只能用在 `Copy` 型別。
- 安全的原因是它不會給你裡面的參考。
- 這種特性叫內部可變性。
