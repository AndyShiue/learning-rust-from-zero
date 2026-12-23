# `RwLock<T>`

## 本集目標

讓很多人可以同時讀。

## 正文

`Mutex` 不管你要讀還是要寫，一次都只放一個人進來。但大家都只是看的話，同時看也沒有關係。

`RwLock`（read-write lock，讀寫鎖）會分開處理：

```rust,editable
use std::sync::{Arc, RwLock};
use std::thread;

fn main() {
    let price = Arc::new(RwLock::new(100));
    let mut handles = vec![];

    for i in 1..=3 {
        let price = Arc::clone(&price);
        handles.push(thread::spawn(move || {
            let p = price.read().expect("鎖壞了"); // 可以很多人一起讀
            println!("客人 {} 看到 {} 元", i, *p);
        }));
    }

    {
        let mut p = price.write().expect("鎖壞了"); // 只能一個人寫
        *p = 80;
    }

    for h in handles {
        h.join().expect("失敗");
    }
}
```

- `read()`：可以很多人同時拿到，只能讀。
- `write()`：只能有一個，而且那時候不能有人在讀。

規則和借用完全相同：**很多個讀，或是一個寫**。它就是多執行緒版的 `RefCell`，只是衝突時會等待，而不是 panic。

客人看到的可能是 100，也可能是 80，因為順序不固定。但絕對不會看到改到一半的值。

### 要用哪一個？

一開始用 `Mutex` 就好，它比較單純。`RwLock` 要多記錄有幾個人在讀，自己的成本比較高，適合**讀的次數遠多於寫，而且每次讀要花一點時間**的情況。

另外，如果一直有人在讀，寫的人可能要等很久，這叫做**飢餓**（starvation）。

### 不要在同一條執行緒重複拿

已經拿著 `read()`，又呼叫一次 `read()`，看起來沒有問題，其實可能會永遠卡住。因為中間如果有人在等著寫，有些系統會讓後來的讀者排在後面，而你又在等自己。文件上說也可能會 panic。所以用完就放開，再拿下一次。

另外，`RwLock<T>` 要能跨執行緒共享，`T` 需要 `Send` 和 `Sync`。因為真的會有很多人同時拿著 `&T`。

## 重點整理

- `RwLock<T>`：很多個 `read()`，或是一個 `write()`。
- 適合讀遠多於寫的情況，平常用 `Mutex` 就好。
- 不要在同一條執行緒重複拿同一個鎖。
