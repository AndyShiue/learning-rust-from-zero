# `async` 閉包

## 本集目標

使用 `async || { ... }`，並了解它和普通閉包回傳 `async` block 的差別。

> 本集補充第 6 章的閉包和第 12 章的非同步。

## 正文

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
fn main() {
    let greet = async |name: &str| {
        println!("嗨，{}", name);
    };

    block_on(async {
        greet("小明").await;
        greet("小美").await;
    });
}
```

（這裡用的是第 12 章第 6 集那個最簡單的 `block_on`。）

在閉包前面加上 `async`，呼叫之後會得到一個 `Future`，要 `.await` 才會執行，和 `async fn` 一樣。

### 為什麼不寫成 `|| async { ... }`？

普通的閉包也可以回傳一個 `async` block，在很多舊的程式碼裡都看得到。但它有一個限制：

```rust,compile_fail
fn main() {
    let mut count = 0;
    let mut add = || async {
        count += 1; // 錯誤
    };
    let _future = add();
}
```

閉包一呼叫就結束了，回傳的 `Future` 卻要在之後才執行，那時候還需要用到閉包裡的 `count`。但普通的閉包沒有辦法說「我回傳的東西借用了我自己」。

這正是上一集的問題，`FnMut` 的回傳型別是固定的，不能跟著每次借用改變。

所以以前常寫成 `|| async move { ... }`，讓 `Future` 直接拿走需要的東西。但如果是 `String` 這種不能 `Copy` 的值，拿走之後就沒有了，閉包只能呼叫一次。

`async` 閉包就沒有這個問題：

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
fn main() {
    let mut count = 0;
    let mut add = async || {
        count += 1;
        println!("第 {} 次", count);
    };

    block_on(async {
        add().await;
        add().await;
    });
}
```

每次呼叫得到的 `Future`，都會借用閉包，直到它完成為止。

### `AsyncFn` 三兄弟

普通的閉包有 `Fn`、`FnMut`、`FnOnce`，`async` 閉包也有對應的三個：

| 普通的閉包 | `async` 閉包 | 對環境做的事 |
|---|---|---|
| `Fn` | `AsyncFn` | 只讀取 |
| `FnMut` | `AsyncFnMut` | 會修改 |
| `FnOnce` | `AsyncFnOnce` | 會拿走，只能呼叫一次 |

想寫一個接收非同步工作的函數，就這樣寫：

```rust
# use std::task::{Context, Poll, Waker};
#
# fn block_on<F: Future>(future: F) -> F::Output {
#     let mut future = Box::pin(future);
#     let mut cx = Context::from_waker(Waker::noop());
#
#     loop {
#         if let Poll::Ready(value) = future.as_mut().poll(&mut cx) {
#             return value;
#         }
#     }
# }
#
async fn run_twice(job: impl AsyncFn(&str)) {
    job("第一次").await;
    job("第二次").await;
}

fn main() {
    let prefix = String::from("執行");
    block_on(run_twice(async |name| {
        println!("{}{}", prefix, name);
    }));
}
```

普通的 `async fn` 也符合這些條件，可以直接傳進去。

### 裡面大概長什麼樣子？

第 6 章第 3 集把閉包想成一個存著變數的 `struct`。`async` 閉包也一樣，只是呼叫的方法會回傳 `Future`，而且這個 `Future` 可以借用 `struct` 自己。簡化之後大約是這樣：

```rust,ignore
trait AsyncFnMut<Args> {
    type Output;
    type CallFuture<'a>: Future<Output = Self::Output>
    where
        Self: 'a;

    fn call_mut<'a>(&'a mut self, args: Args) -> Self::CallFuture<'a>;
}
```

`CallFuture<'a>` 就是上一集的 GAT。

### `async move`

`async move || { ... }` 會把外面的變數拿進**閉包**裡，和普通的 `move` 閉包一樣。每次呼叫得到的 `Future`，還是借用閉包裡的變數，所以依然可以呼叫很多次。

## 重點整理

- `async |x| { ... }` 建立 `async` 閉包，呼叫後得到 `Future`。
- 它的 `Future` 可以借用閉包裡的變數，普通閉包回傳 `async` block 做不到。
- 接收 `async` 閉包時，使用 `AsyncFn`、`AsyncFnMut`、`AsyncFnOnce`。
