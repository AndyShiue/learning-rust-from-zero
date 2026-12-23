# `mpsc`

## 本集目標

讓執行緒用傳訊息的方式合作。

## 正文

前面都是大家共用同一份資料，輪流使用。還有另一種想法：**資料不要共用，用傳的**。

就像餐廳，外場把點單送到廚房，廚房照著順序做。沒有人需要搶同一張單子。

```rust,editable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    let kitchen = thread::spawn(move || {
        for order in rx {
            println!("廚房開始做：{}", order);
        }
        println!("沒有新的點單了，廚房休息");
    });

    tx.send(String::from("咖哩飯")).expect("廚房關了");
    tx.send(String::from("拉麵")).expect("廚房關了");
    drop(tx); // 告訴廚房，不會再有了

    kitchen.join().expect("失敗");
}
```

這種管道叫做 **channel**。`mpsc::channel()` 回傳兩端：

- `tx`（transmitter）：發送端，用 `send` 送東西進去。
- `rx`（receiver）：接收端，用 `recv` 拿出來。沒有東西時，會停下來等。

用 `for` 走訪 `rx`，就是一直 `recv`，直到結束。

### 所有權也跟著走

`send(order)` 會把所有權送過去。送出去之後，原本的執行緒就不能再用了。資料在任何時候都只有一個擁有者，所以不需要鎖，也不可能有資料競爭。

### 很多個發送端

mpsc 是 multiple producer, single consumer 的縮寫：可以有**很多個發送端**，但只有**一個接收端**。

```rust,editable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * i).expect("沒有人在接收");
        });
    }
    drop(tx); // 自己手上這一個也要放掉

    let sum: i32 = rx.iter().sum();
    println!("{}", sum); // 14
}
```

### 什麼時候結束？

**所有的發送端都被清理**，而且東西都拿完之後，接收端就知道不會再有了，`for` 迴圈會結束，`recv()` 會回傳 `Err`。

所以上面兩個例子都有 `drop(tx)`。忘記的話，自己手上還有一個發送端，接收端會永遠等下去。這是使用 channel 最常犯的錯。

反過來，接收端不見了，`send` 會回傳 `Err`。

### 怎麼選？

- 工作可以分成一站一站，把東西交給下一站：用 channel。
- 大家需要反覆讀寫同一份狀態：用 `Mutex`。

`mpsc::channel()` 沒有數量限制，送得太快會一直堆積。`mpsc::sync_channel(10)` 最多放 10 個，滿了發送端就要等。

## 重點整理

- channel 用傳遞代替共享，`send` 會交出所有權。
- `mpsc` 可以有很多個發送端，但只有一個接收端。
- 所有發送端都清理之後，接收端才會結束，記得放掉自己手上的 `tx`。
