# `thread::scope` 簡介

## 本集目標

讓執行緒直接借用外面的變數。

## 正文

`thread::spawn` 要求 `'static`，因為不確定新的執行緒會跑到什麼時候，所以常常要包 `Arc`。但很多時候，我們只是想把工作分成幾份，做完馬上收回來。

`thread::scope` 保證裡面開的執行緒，**在離開之前一定全部結束**：

```rust,editable
use std::thread;

fn main() {
    let data = vec![1, 2, 3, 4, 5, 6];

    let (left, right) = data.split_at(3); // 切成兩半

    let (a, b) = thread::scope(|s| {
        let h1 = s.spawn(|| left.iter().sum::<i32>());
        let h2 = s.spawn(|| right.iter().sum::<i32>());
        (h1.join().expect("失敗"), h2.join().expect("失敗"))
    });

    println!("{} + {} = {}", a, b, a + b);
    println!("{:?} 還在", data);
}
```

沒有 `Arc`，也沒有 `move`，直接借用就好。因為編譯器知道，`scope` 結束後，裡面的執行緒都不在了，借用也就跟著結束。沒有 `join` 的也會自動等待。

### 也能修改

借用規則還是一樣，只是現在跨越了執行緒：

```rust,editable
use std::thread;

fn main() {
    let mut data = [1, 2, 3, 4];
    let (left, right) = data.split_at_mut(2);

    thread::scope(|s| {
        s.spawn(|| {
            for x in left {
                *x *= 10;
            }
        });
        s.spawn(|| {
            for x in right {
                *x *= 100;
            }
        });
    });

    println!("{:?}", data); // [10, 20, 300, 400]
}
```

`split_at_mut` 切出兩段不重疊的 `&mut`，兩條執行緒各改各的，完全不需要鎖。如果兩邊都想改同一段，編譯器會直接拒絕。

### 要用哪一個？

- 把工作分出去，等它做完再繼續：用 `thread::scope`。
- 要讓執行緒獨立地一直跑下去：用 `thread::spawn`。

如果是要平行處理大量資料，可以看看 `rayon` 這個 `crate`，它能讓你把 `.iter()` 改成 `.par_iter()`，就自動分給很多條執行緒做。

## 重點整理

- `thread::scope` 裡開的執行緒，離開之前一定會結束。
- 所以可以直接借用外面的變數，不需要 `Arc` 和 `move`。
- 借用規則仍然有效，分成不重疊的部分就能同時修改。

恭喜你完成了第 10 章！🎉 你已經看到，Rust 不是靠一套特別的規則處理多執行緒，而是把所有權、借用、`trait` 和生命週期，用在新的地方。下一章會介紹各種進階的語言功能，讓你讀懂那些看起來有點神祕的程式碼。
