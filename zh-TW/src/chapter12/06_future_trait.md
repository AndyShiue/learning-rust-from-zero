# `Future` `trait` 與最陽春的 executor

## 本集目標

看懂 `Future` 的定義，並自己寫出 `block_on`。

## 正文

從這一集開始，先把 Tokio 放在一邊。我們要自己做一個小小的 runtime，看看裡面到底有什麼。

### `Future` 的定義

```rust,ignore
trait Future {
    type Output;
    fn poll(self: Pin<&mut Self>, cx: &mut Context) -> Poll<Self::Output>;
}

enum Poll<T> {
    Ready(T), // 好了，這是結果
    Pending,  // 還沒好
}
```

只有一個方法 `poll`，意思是「問問看好了沒，順便推進一點」。第 6 章第 8 集的 `Iterator` 靠 `next` 一次拿一個，`Future` 則是靠 `poll` 一次推進一步。

- 回傳 `Ready(值)`：完成了。
- 回傳 `Pending`：還沒好，之後再來問。

簽名裡有兩個陌生的東西，先這樣理解就好：

- `Pin<&mut Self>`：一種比較嚴格的 `&mut Self`，第 17 集會說明原因。
- `Context`：裡面放著「好了的時候怎麼通知我」，第 10 集會用到。

平常寫的 `&self`、`&mut self`，其實是 `self: &Self`、`self: &mut Self` 的簡寫。`self` 的型別也可以自己寫出來，但不是什麼都行，只能是這些：`Self`、`&Self`、`&mut Self`、`Box<Self>`、`Rc<Self>`、`Arc<Self>`，以及用 `Pin` 包住的指標。`poll` 寫的是 `self: Pin<&mut Self>`，所以手上要先有這種東西，才能呼叫它。第 10 集還會看到 `self: Arc<Self>`。

在別人的程式碼裡，你會看到 `Context` 寫成 `Context<'_>`。`'_` 是說「這裡面藏著一個參考，生命週期由編譯器推斷」，意思一樣，我們就省略不寫。

### 誰來呼叫 `poll`？

`.await` 會呼叫 `poll`，但 `.await` 自己也在另一個 `Future` 裡。一層一層往外，最外面那一個，就要由 **executor**（執行者）來推動。

最簡單的 executor，就是一直問，問到好為止：

```rust,editable
use std::task::{Context, Poll, Waker};

fn block_on<F: Future>(future: F) -> F::Output {
    let mut future = Box::pin(future);               // 1
    let mut cx = Context::from_waker(Waker::noop()); // 2

    loop {
        if let Poll::Ready(value) = future.as_mut().poll(&mut cx) { // 3
            return value;
        }
    }
}

async fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    let n = block_on(async {
        let x = add(1, 2).await;
        add(x, 10).await
    });
    println!("{}", n); // 13
}
```

沒有 Tokio，`async` 和 `.await` 照樣能用！

1. `Box::pin` 把 `Future` 放到 heap 上，得到 `Pin<Box<F>>`，這是 `poll` 要求的形式。
2. `Waker::noop()` 是一個什麼都不做的通知工具，因為我們會一直問，不需要別人通知。
3. `as_mut()` 從 `Pin<Box<F>>` 借出 `Pin<&mut F>`，才能一次又一次地呼叫 `poll`。

Rust 本身只需要認識 `Future` 這個 `trait`，怎麼安排執行則完全交給函式庫。所以我們才能自己寫一個。

### 其實根本沒有等

上面的例子，第一次 `poll` 就會得到 `Ready`，因為裡面沒有任何需要等的事。下一集就來做一個真的要等待的 `Future`。

## 重點整理

- `Future` 只有一個方法 `poll`，回傳 `Ready(值)` 或 `Pending`。
- executor 負責推動最外層的 `Future`。
- 最簡單的 `block_on`，就是在迴圈裡一直 `poll`，直到 `Ready`。
