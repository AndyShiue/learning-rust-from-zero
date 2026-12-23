# `Arc<T>`

## 本集目標

讓多條執行緒共同擁有同一份資料。

## 正文

`Arc` 的 A 是 **atomic**，字面上是「不可分割的」。它的計數在加減時，讀取、計算、寫回是一口氣完成的，別人沒辦法插進來。除此之外，用法和 `Rc` 完全相同：

```rust,editable
use std::sync::Arc;
use std::thread;

fn main() {
    let menu = Arc::new(vec!["咖哩飯", "拉麵", "水餃"]);
    let mut handles = vec![];

    for i in 0..3 {
        let menu = Arc::clone(&menu);
        handles.push(thread::spawn(move || {
            println!("第 {} 桌點了{}", i + 1, menu[i]);
        }));
    }

    for h in handles {
        h.join().expect("失敗");
    }
    println!("菜單有 {} 道菜", menu.len());
}
```

這是很固定的寫法：

1. 用 `Arc::new` 包住要共享的資料。
2. 每開一條執行緒之前，先 `Arc::clone` 一份。
3. 用 `move` 把那一份交給閉包。

複製的只是指標，菜單只有一份。迴圈裡的 `let menu = ...` 是 shadowing，每次產生一個新的 `menu`，剛好被閉包拿走。

### 只能看，不能改

和 `Rc` 一樣，`Arc` 只給你 `&T`。要修改的話，還需要搭配後面幾集的工具。

### `Arc` 不會讓裡面變安全

`Arc` 保護的只有**計數**。如果裡面放 `RefCell`，還是不能交給其他執行緒。

`Arc<T>` 要有 `Send` 和 `Sync`，條件是 `T` 同時有 `Send` 和 `Sync`。

- 需要 `Sync`：因為很多條執行緒會同時拿到 `&T`。
- 需要 `Send`：因為最後放手的那條執行緒要負責清理 `T`，而那不一定是建立它的執行緒，就像整個交給了它。

所以 `Arc<RefCell<T>>` 行不通。單執行緒的 `Rc<RefCell<T>>`，到了多執行緒，會變成 `Arc<Mutex<T>>`，再過兩集就會看到。

## 重點整理

- `Arc<T>` 是可以跨執行緒的 `Rc<T>`，計數的加減不會被打斷。
- 固定寫法：每條執行緒先 `Arc::clone` 一份，再 `move` 進去。
- 只能讀。裡面的 `T` 要有 `Send` 和 `Sync`，才能跨執行緒共享。
