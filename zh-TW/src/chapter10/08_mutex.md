# `Mutex<T>`

## 本集目標

用鎖保護資料，一次只讓一條執行緒使用。

## 正文

想像一間只有一把鑰匙的廁所。要用的人先拿鑰匙，用完放回去；鑰匙不在的時候，其他人就排隊等。

`Mutex`（mutual exclusion，互斥）就是這把鎖：

```rust,editable
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let log = Arc::new(Mutex::new(Vec::new()));
    let mut handles = vec![];

    for i in 1..=3 {
        let log = Arc::clone(&log);
        handles.push(thread::spawn(move || {
            let mut guard = log.lock().expect("鎖壞了");
            guard.push(format!("第 {} 條執行緒來過", i));
        })); // guard 在閉包結束時清理，自動把鎖放開
    }

    for h in handles {
        h.join().expect("失敗");
    }
    println!("{:?}", log.lock().expect("鎖壞了"));
}
```

- `lock()`：拿鎖。被別人拿走的話，就**停在這裡等**。
- 得到的是 `MutexGuard`，可以像 `&mut Vec` 一樣使用，因為它有 `Deref` 和 `DerefMut`。
- 沒有「解鎖」的函數。`MutexGuard` 離開作用域時，`Drop` 會自動放開鎖，不可能忘記。

`lock()` 回傳 `Result`，原因留到第 10 集。

### 資料放在鎖裡面

很多語言的鎖和資料是分開的，要靠自己記得「用這個資料之前要先拿那個鎖」。Rust 把資料放在 `Mutex` **裡面**，不拿鎖就完全碰不到，忘不了。

### `Arc<Mutex<T>>`

這是多執行緒裡最常看到的組合：

- `Arc`：讓大家都有一份指標。
- `Mutex`：讓大家輪流修改。

第 5 章第 32 集的 `Rc<RefCell<T>>`，兩層的分工一模一樣。差別在於，`RefCell` 遇到衝突會 panic，`Mutex` 則是等待。

### 盡快放開

拿著鎖的時候，其他人都在等。所以不要拿著鎖去做很慢的事：

```rust,editable
use std::sync::Mutex;

fn main() {
    let numbers = Mutex::new(vec![1, 2, 3]);

    let copy = {
        let guard = numbers.lock().expect("鎖壞了");
        guard.clone()
    }; // 這裡就放開了

    // 慢慢計算，不影響別人
    let sum: i32 = copy.iter().sum();
    println!("{}", sum);
}
```

用一對大括號縮小範圍，或是呼叫 `drop(guard)`，都可以提早放開。

如果只用一次，連變數都不必取：`numbers.lock().expect("鎖壞了").push(4);`，這一行結束就會放開。

### 為什麼 `Mutex` 有 `Sync`？

`Mutex<T>` 只要求 `T` 有 `Send`，就能讓很多執行緒一起使用，**不需要** `T` 有 `Sync`。因為任何時候都只有拿到鎖的那一條能碰到資料，相當於大家輪流把資料交給下一個人。所以 `Mutex<Cell<i32>>` 也可以共享。

## 重點整理

- `Mutex<T>` 把資料鎖在裡面，`lock()` 拿到之後才能用，一次只有一個。
- `MutexGuard` 離開作用域時，自動放開鎖。
- `Arc<Mutex<T>>`：`Arc` 負責共享，`Mutex` 負責輪流修改。
- 拿著鎖的時間越短越好。
