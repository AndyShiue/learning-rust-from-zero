# `pin!`

## 本集目標

不使用 heap 也能固定一個 `Future`。

## 正文

`Box::pin` 要把 `Future` 放到 heap 上，每次都要申請一塊記憶體。如果這個 `Future` 只在目前的函數裡使用，其實可以直接固定在 stack 上，用的是標準庫的 `pin!` 巨集：

```rust,editable
use std::pin::pin;
use std::task::{Context, Poll, Waker};

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = pin!(future); // 原本是 Box::pin(future)
    let mut cx = Context::from_waker(Waker::noop());

    loop {
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
            return value;
        }
    }
}

fn main() {
    println!("{}", block_on(async { 1 + 2 }));
}
```

得到的是 `Pin<&mut F>`，用起來和之前一樣。

### 為什麼安全？

`pin!(future)` 會拿走 `future` 的所有權，把它藏在一個你**沒有辦法叫出名字**的地方，只給你一個 `Pin<&mut F>`。既然碰不到原本的變數，就沒辦法把它搬走了。這就是它和 `Pin::new(&mut future)` 的差別。

### 為什麼一定要是巨集？

如果寫成函數：

```rust,ignore
fn pin<F>(future: F) -> Pin<&mut F> { ... }
```

`future` 會是這個函數的區域變數，函數一結束就消失了，回傳的參考會變成懸垂的。這是第 4 章第 10 集就遇過的問題，編譯器不會答應。

巨集不一樣，它會在你呼叫的地方直接展開成程式碼，所以值會留在**你的**函數裡。

### 該用哪一個？

| | `pin!` | `Box::pin` |
|---|---|---|
| 放在哪裡 | 目前函數的 stack | heap |
| 得到 | `Pin<&mut F>`，只是借用 | `Pin<Box<F>>`，擁有它 |
| 可以回傳或存起來嗎？ | 不行 | 可以 |

只在函數裡用，選 `pin!`。要放進 `Vec`、放進 `struct`、交給別人，選 `Box::pin`。

## 重點整理

- `pin!` 把值固定在目前的 stack 上，不需要申請 heap。
- 它會把原本的變數藏起來，所以沒有人能再搬動它。
- 要傳到函數外面的話，使用 `Box::pin`。
