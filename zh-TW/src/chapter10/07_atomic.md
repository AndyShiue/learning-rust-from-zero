# atomic 型別

## 本集目標

讓多條執行緒安全地修改同一個數字。

## 正文

`Arc` 的計數用的是 atomic 操作。我們自己也能用，標準庫提供了 `AtomicI32`、`AtomicUsize`、`AtomicBool` 等型別：

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicI32, Ordering};
use std::thread;

fn main() {
    let count = Arc::new(AtomicI32::new(0));
    let mut handles = vec![];

    for _ in 0..4 {
        let count = Arc::clone(&count);
        handles.push(thread::spawn(move || {
            for _ in 0..1000 {
                count.fetch_add(1, Ordering::Relaxed);
            }
        }));
    }

    for h in handles {
        h.join().expect("失敗");
    }
    println!("{}", count.load(Ordering::Relaxed)); // 一定是 4000
}
```

- `load(...)`：讀。
- `store(值, ...)`：寫。
- `fetch_add(值, ...)`：加上去，並回傳**加之前**的值。

`fetch_add` 是一個不可分割的動作，所以不會發生「兩個人都讀到 5」的情況。

如果改成先 `load`，加 1，再 `store`，就又有空隙了，結果可能會少於 4000。每一步各自都是 atomic，但合起來不是。

### 不需要 `&mut`

`fetch_add` 只要 `&self`，所以能放在 `Arc` 裡。這也是內部可變性，相當於多執行緒版的 `Cell`。差別在於，它的操作是由處理器保證不被打斷，所以有 `Sync`。

### `Ordering` 是什麼？

（這個 `Ordering` 和比大小的 `Ordering` 只是同名，沒有關係。）

為了跑得更快，編譯器和處理器可能會**調換指令的順序**，只要對這條執行緒自己來說結果一樣就好。可是其他執行緒可能會看到不同的先後。

假設甲準備好資料，再舉起旗子；乙看到旗子，才去讀資料：

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, AtomicI32, Ordering};
use std::thread;

fn main() {
    let data = Arc::new(AtomicI32::new(0));
    let ready = Arc::new(AtomicBool::new(false));

    let (d, r) = (Arc::clone(&data), Arc::clone(&ready));
    let handle = thread::spawn(move || {
        d.store(42, Ordering::Relaxed);  // 1. 準備資料
        r.store(true, Ordering::SeqCst); // 2. 舉旗子
    });

    while !ready.load(Ordering::SeqCst) {
        thread::yield_now(); // 還沒好，先讓別人做事
    }
    println!("{}", data.load(Ordering::Relaxed)); // 一定是 42
    handle.join().expect("失敗");
}
```

`Ordering` 說的就是這個操作要不要順便保證**其他資料**的先後：

- `Relaxed`：只保證這個數字本身不會出錯，不保證其他東西的先後。如果旗子的兩個操作都用它，乙可能看到旗子舉起來了，讀到的資料卻還是 0。
- `SeqCst`：最嚴格。乙看到旗子，就一定看得到舉旗之前做的事。

單純計數用 `Relaxed` 就可以。其他情況，如果沒有把握就用 `SeqCst`。你還會看到 `Acquire` 和 `Release`，它們介於兩者之間，專門用在這種「準備好了」的情況。

要小心的是，atomic 只適合**單一**的數字或旗子。想保護一個 `Vec`，或是要讓好幾個值保持一致，請用下一集的 `Mutex`。

## 重點整理

- `AtomicI32`、`AtomicBool` 等型別，可以讓多條執行緒用 `&` 安全地修改。
- `fetch_add` 是一個動作；`load` 之後再 `store` 則會有空隙。
- 單純計數用 `Relaxed`，沒有把握就用 `SeqCst`。
- 比較複雜的資料要用鎖。
