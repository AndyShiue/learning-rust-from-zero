# 自我參照的 `Future`

## 本集目標

了解為什麼有些 `Future` 不能隨便搬動。

## 正文

從這一集開始的四集，會說明 `Pin` 到底是什麼。這是 Rust 裡公認最難的主題之一。看不懂也不會影響你使用 `async`，可以先跳到第 21 集。

### move 會改變位置

```rust,editable
fn main() {
    let a = String::from("hello");
    println!("a 在 {:p}", &a);
    let b = a; // move
    println!("b 在 {:p}", &b);
}
```

`{:p}` 會印出位址。`a` 和 `b` 是兩個不同的變數，所以位置通常不一樣。move 就是把值搬到新的地方，舊的地方作廢。

這平常沒有問題，因為所有權的規則保證，沒有人會再使用舊的位置。

### 除非它指著自己

想想上一集的狀態機，如果函數長這樣：

```rust,ignore
async fn greet() {
    let name = String::from("小明");
    let r = &name;     // r 借用 name
    something().await; // 停在這裡
    println!("{}", r); // 之後還要用
}
```

停在 `.await` 的時候，`name` 和 `r` 都要存起來：

```ignore
位址 1000 的狀態機
|-- name: "小明"
+-- r: 1000 ---> 指著同一個狀態機裡面的 name
```

`r` 指著**自己這個狀態機裡面**的另一個欄位，這叫做**自我參照**。如果現在把整個狀態機搬到位址 2000：

```ignore
位址 2000 的狀態機
|-- name: "小明"（現在在位址 2000）
+-- r: 1000 ---> 還是指著 1000，那裡已經作廢了！
```

move 只是原封不動地複製那些 bytes，沒有人會去修改 `r`。於是 `r` 變成懸垂的指標，之後使用它就是未定義行為。

我們自己寫的 `struct` 不會有這個危險，如果有欄位借用了自己，借用檢查器就不會再讓你搬動它。但編譯器替 `async fn` 產生的狀態機，會自然出現這種結構，需要另外想辦法。

### 什麼時候搬才危險？

- **還沒 `poll` 過**：還在 `Start`，裡面還沒有 `r`，搬動很安全。所以可以把 `Future` 傳給 `spawn`、放進 `Box`。
- **`poll` 過之後**：可能已經停在某個 `.await`，裡面可能有自我參照，**不能再搬了**。

要怎麼防止「`poll` 過之後又被搬走」呢？先看看，如果沒有特別防範，這件事做不做得到。這是一個沒有自我參照的 `Future`：

```rust,editable
use std::pin::Pin;
use std::task::{Context, Poll, Waker};

struct Counter {
    count: u32,
}

impl Future for Counter {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context) -> Poll<()> {
        self.count += 1;
        println!("第 {} 次 poll，我在 {:p}", self.count, &*self);
        Poll::Pending
    }
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());

    let mut counter = Counter { count: 0 };
    let _ = Pin::new(&mut counter).poll(&mut cx);

    let mut moved = counter; // 搬走！
    let _ = Pin::new(&mut moved).poll(&mut cx);
}
```

做得到。`Counter` 裡面只有一個數字，搬了也沒關係。

換成 `async fn` 產生的 `Future`，同樣的寫法就會被拒絕：

```rust,compile_fail
use std::pin::Pin;
use std::task::{Context, Waker};

async fn something() {}

async fn greet() {
    let name = String::from("小明");
    let r = &name;
    something().await;
    println!("{}", r);
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut future = greet();
    let _ = Pin::new(&mut future).poll(&mut cx); // 錯誤
}
```

編譯器連第一次 `poll` 都不准，因為用這種方法固定，之後還是有機會把它搬走。它怎麼知道哪些可以、哪些不行？接下來兩集會說明。

## 重點整理

- move 會改變值的位置。
- `async fn` 的狀態機可能有欄位指著自己的另一個欄位，搬動後就會變成懸垂的指標。
- 所以 `Future` 開始 `poll` 之後，就不能再搬動。
