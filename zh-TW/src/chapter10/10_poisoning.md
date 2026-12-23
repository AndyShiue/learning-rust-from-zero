# poisoning

## 本集目標

了解 `lock()` 為什麼會回傳 `Result`。

## 正文

假設有一條執行緒拿著鎖，正在把錢從甲搬到乙。它扣了甲的錢，還沒加給乙，就 panic 了。`MutexGuard` 仍然會被清理，鎖也會放開。但是裡面的資料，現在是**改到一半**的狀態。

下一個拿到鎖的人應該要知道這件事。所以 `Mutex` 會記下來：「上一個人拿著鎖的時候 panic 了。」這叫做**中毒**（poisoning）。之後 `lock()` 都會回傳 `Err`：

```rust,editable
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let data = Arc::new(Mutex::new(5));

    let d = Arc::clone(&data);
    let result = thread::spawn(move || {
        let mut guard = d.lock().expect("鎖壞了");
        *guard = 100;
        panic!("做到一半出錯了");
    })
    .join();
    println!("那條執行緒失敗了嗎？{}", result.is_err());

    match data.lock() {
        Ok(guard) => println!("正常：{}", *guard),
        Err(e) => println!("中毒了，裡面是 {}", *e.into_inner()),
    }
}
```

### 該怎麼辦？

**一、跟著 panic。** 也就是一直以來寫的 `.lock().expect("鎖壞了")`。別的執行緒已經出了嚴重的錯，資料可能不正確，那就不要繼續。這是最常見的做法。

**二、不在意，繼續用。** 如果你確定資料不會有改到一半的問題，例如只是一個計數，可以把 guard 拿出來：

```rust,ignore
let guard = data.lock().unwrap_or_else(|e| e.into_inner());
```

鎖仍然會保持中毒，所以每次都要這樣寫。

**三、修好它。** 檢查資料，改回合理的值，再呼叫 `data.clear_poison()`，之後就恢復正常了。

不管用哪一種，中毒都不是記憶體的問題，資料還是好好的一個 `i32`。它只是提醒你，內容在**邏輯上**可能不對。

### `RwLock` 也會

只有拿著 `write()` 的時候 panic 才會中毒。只是讀，不會把資料弄成一半。

## 重點整理

- 拿著鎖的時候 panic，`Mutex` 會中毒，之後 `lock()` 回傳 `Err`。
- 它提醒你資料可能只改到一半。
- 最常見的做法是用 `expect` 跟著 panic；確定沒有影響時，可以用 `into_inner()` 繼續。
