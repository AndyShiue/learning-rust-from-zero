# `RefCell` 在多執行緒

## 本集目標

了解 `RefCell` 為什麼沒有 `Sync`。

## 正文

`RefCell` 的特別之處是**內部可變性**：只有 `&` 也能修改裡面的東西。但這樣一來，「大家都只有 `&T`，所以沒有人會改」就不成立了。

它的做法是在裡面記一個數字，表示目前借出去幾次，每次借用時檢查。這個數字只是普通的整數。如果兩條執行緒同時呼叫 `borrow_mut()`：

```ignore
甲：看看計數，沒有人借用
乙：看看計數，沒有人借用
甲：記下「可變借用中」，拿到 &mut
乙：記下「可變借用中」，拿到 &mut（兩個 &mut！）
```

和上一集加 1 的問題一模一樣。檢查和記錄之間有空隙，別人可以插進來。

所以 `RefCell` 沒有 `Sync`，**不能讓多條執行緒一起使用**：

```rust,compile_fail
use std::cell::RefCell;
use std::thread;

fn main() {
    let data = RefCell::new(5);
    thread::scope(|s| {
        s.spawn(|| *data.borrow_mut() += 1); // 錯誤：RefCell 沒有 Sync
        s.spawn(|| *data.borrow_mut() += 1);
    });
}
```

（`thread::scope` 可以讓執行緒借用外面的變數，第 13 集會介紹。）

### 但是可以整個交出去

`RefCell` 有 `Send`（只要裡面的東西有）：

```rust,editable
use std::cell::RefCell;
use std::thread;

fn main() {
    let data = RefCell::new(vec![1, 2]);

    let handle = thread::spawn(move || {
        data.borrow_mut().push(3);
        data // 用完交回來
    });

    let data = handle.join().expect("失敗");
    println!("{:?}", data.borrow());
}
```

整個交給另一條執行緒之後，只有那條執行緒能碰它。任何時候都只有一條執行緒在用，計數就不會亂掉。

`Cell` 也是一樣：可以交出去，不能一起用。

## 重點整理

- `RefCell` 的借用計數是普通整數，兩條執行緒同時檢查會出錯。
- 所以它沒有 `Sync`，不能讓多條執行緒同時使用。
- 它有 `Send`，可以整個交給另一條執行緒。
