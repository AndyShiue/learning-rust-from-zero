# `Unpin`

## 本集目標

認識「搬了也沒關係」的標記。

## 正文

### 大部分的型別根本不怕搬

`i32`、`String`、`Vec`、你自己寫的 `struct`，裡面都沒有指向自己的指標，搬到哪裡都沒問題。對它們來說，`Pin` 的限制完全是多餘的。

所以 Rust 有一個標記叫做 **`Unpin`**，意思是「**我搬了也不會壞，`Pin` 不用管我**」。

它和 `Send`、`Sync` 一樣是自動加上的：所有欄位都是 `Unpin`，整個型別就是 `Unpin`。幾乎所有型別都有。

```rust,editable
fn check<T: Unpin>(_: T) {
    println!("搬了也沒關係");
}

fn main() {
    check(42);
    check(String::from("hi"));
    check(vec![1, 2, 3]);
}
```

最主要的例外，就是 `async fn` 和 `async` block 產生的 `Future`：

```rust,compile_fail
fn check<T: Unpin>(_: T) {}

async fn hello() {}

fn main() {
    check(hello()); // 錯誤
}
```

`hello` 裡面其實什麼都沒有，不可能自我參照。但編譯器不會一個一個分辨，而是**一律**當成不能搬。

### 限制消失了

型別是 `Unpin` 的話，上一集的兩個限制都會解除：

```rust,editable
use std::pin::Pin;

fn main() {
    let mut n = 10;
    let mut pinned = Pin::new(&mut n); // 可以用 Pin::new

    *pinned = 100;                           // 可以直接修改
    let normal: &mut i32 = pinned.get_mut(); // 可以拿回普通的 &mut
    *normal += 5;

    println!("{}", n);
}
```

- **`Pin::new`** 只收 `Unpin` 的型別。這就是上上集的 `Counter` 可以，而 `greet()` 不行的原因。
- **直接修改**和 **`get_mut`** 也只有 `Unpin` 的型別可以用。

這也解釋了，我們寫 `Delay` 的時候為什麼能直接寫 `self.started = true`，寫 `Read` 的時候為什麼能用 `self.get_mut()`。它們的欄位都很普通，所以自動是 `Unpin`。

### 整理一下

| | `Unpin` 的型別 | `async` 產生的 `Future` |
|---|---|---|
| 例子 | `i32`、`String`、`Delay` | `greet()`、`async { ... }` |
| 固定之後能搬嗎？ | 可以，反正不會壞 | 不行 |
| 怎麼固定？ | `Pin::new(&mut x)` | `Box::pin(x)` 或下一集的 `pin!` |

`Unpin` 這個名字很容易搞混。它不是「還沒有被固定」，而是「固定不固定都沒差」。

## 重點整理

- `Unpin` 表示搬動也不會壞，幾乎所有型別都有，而且是自動加上的。
- `async` 產生的 `Future` 不是 `Unpin`。
- `Pin::new` 和 `get_mut` 只能用在 `Unpin` 的型別上。
