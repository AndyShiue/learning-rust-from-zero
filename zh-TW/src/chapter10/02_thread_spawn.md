# `thread::spawn`

## 本集目標

讓兩件事同時進行。

## 正文

一個程式裡面，可以有很多條**執行緒**（thread）。每一條都從上到下執行自己的程式碼，彼此同時進行。`main` 自己就是一條，要開新的就用 `thread::spawn`：

```rust,editable
use std::thread;
use std::time::Duration;

fn main() {
    let handle = thread::spawn(|| {
        for i in 1..=5 {
            println!("洗衣機：第 {} 分鐘", i);
            thread::sleep(Duration::from_millis(10));
        }
    });

    for i in 1..=5 {
        println!("我在煮飯：第 {} 步", i);
        thread::sleep(Duration::from_millis(10));
    }

    handle.join().expect("洗衣機壞了");
}
```

`thread::sleep` 讓目前這條執行緒休息一下，`Duration` 表示一段時間。

多跑幾次，兩邊的順序可能會不一樣。誰先誰後由作業系統決定，**我們不能假設任何順序**。

### 等它做完：`join`

`spawn` 會立刻回傳，不會等閉包執行完。它給你一個 `JoinHandle`，呼叫 `join()` 就會停在那裡，等那條執行緒結束。

不等的話會怎樣？`main` 一結束，整個程式就結束了，其他執行緒做到一半也會直接消失。

### 拿回結果

閉包的回傳值，可以從 `join()` 拿到：

```rust,editable
use std::thread;

fn main() {
    let handle = thread::spawn(|| {
        let mut sum: u64 = 0;
        for i in 1..=1000 {
            sum += i;
        }
        sum
    });

    println!("可以先做別的事");
    let sum = handle.join().expect("計算失敗");
    println!("總和是 {}", sum); // 500500
}
```

`join()` 回傳 `Result`，因為那條執行緒可能 panic。**其他執行緒 panic，不會讓整個程式停止**，只會讓 `join()` 得到 `Err`。

### 使用外面的變數

```rust,compile_fail
use std::thread;

fn main() {
    let name = String::from("小明");
    let handle = thread::spawn(|| {
        println!("嗨，{}", name); // 錯誤：只是借用
    });
    handle.join().expect("失敗");
}
```

閉包只是印出 `name`，所以 Rust 想用借用的方式。但新的執行緒可能活得比 `main` 裡的 `name` 久，借來的東西就可能過期。雖然我們看得出來有 `join`，但編譯器只看 `spawn` 的簽名，而它沒有任何保證。

解決方法是用 `move`，把所有權交給新的執行緒：

```rust,editable
use std::thread;

fn main() {
    let name = String::from("小明");
    let handle = thread::spawn(move || {
        println!("嗨，{}", name);
    });
    handle.join().expect("失敗");
    // 這裡不能再用 name 了
}
```

第 6 章第 6 集說過，閉包可能活得比外面的變數久時，就需要 `move`，這就是最典型的例子。

## 重點整理

- `thread::spawn(閉包)` 開一條新的執行緒，立刻回傳 `JoinHandle`。
- `join()` 等它結束，並拿到閉包的回傳值；它 panic 的話會得到 `Err`。
- 執行的順序不固定。`main` 結束，全部都會結束。
- 要用外面的變數，通常要加 `move`。
