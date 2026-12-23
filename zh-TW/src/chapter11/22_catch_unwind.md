# `catch_unwind`

## 本集目標

知道 panic 可以被攔下來，以及為什麼平常不該這樣做。

## 正文

panic 發生時，Rust 會從目前的函數一層一層往外離開，沿途清理每個值。這個過程叫做 **unwind**。它會一直離開到執行緒的最外層。

`catch_unwind` 可以在中途攔下來：

```rust,editable
use std::panic;

fn main() {
    let result = panic::catch_unwind(|| {
        let v = vec![1, 2, 3];
        v[10]
    });

    match result {
        Ok(n) => println!("結果：{}", n),
        Err(_) => println!("裡面 panic 了，但程式還在"),
    }
}
```

錯誤訊息還是會印出來，但程式會繼續執行。

### 什麼時候需要？

- **被 C 呼叫的 Rust 函數**：panic 不能跑到 C 那邊去，否則整個程式會被強制結束。可以先攔下來，換成錯誤代碼回傳。
- **不想讓一個工作拖垮全部**：例如測試工具，一個測試 panic 了，其他的還要繼續。

### 為什麼有時候不能編譯？

```rust,editable
use std::panic::{self, AssertUnwindSafe};

fn main() {
    let mut list = vec![1, 2];

    let result = panic::catch_unwind(AssertUnwindSafe(|| {
        list.push(3);
        panic!("只做到一半");
    }));

    println!("{} {:?}", result.is_err(), list);
}
```

如果閉包可以修改外面的東西，panic 之後，那些東西可能只改到一半。所以編譯器會要求閉包有 `UnwindSafe`，而 `&mut` 沒有。`&Cell` 和 `&RefCell` 也沒有，因為透過它們一樣可以修改。`AssertUnwindSafe` 的意思是「我知道，我會處理」。它不會幫你做任何事，只是讓編譯器放行。

這和鎖的中毒是同一個擔心。

### 不要拿來處理一般的錯誤

有些語言用「丟出錯誤，再接住」當作平常的處理方式。在 Rust 裡，會發生的錯誤用 `Result`，panic 留給程式寫錯的時候。

而且它不一定有用。如果 `Cargo.toml` 設定了 `panic = "abort"`，panic 時會直接結束整個程式，沒有機會攔下來。

## 重點整理

- `catch_unwind` 執行一個閉包，panic 時得到 `Err`，程式可以繼續。
- 主要用在 FFI 的邊界，或是隔離不同的工作。
- 一般的錯誤請用 `Result`。

恭喜你完成了第 11 章！🎉 這些功能不會每天用到，但下次在別人的程式裡看到 `Box<dyn Error>`、`macro_rules!` 或 `unsafe`，你就不會害怕了。

下一章是最後一個大主題：非同步。它解決的問題是「大部分時間都在等待」，而且我們會先自己動手做出一個簡單的版本，看看裡面到底發生了什麼事。
