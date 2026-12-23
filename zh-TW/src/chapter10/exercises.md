# 第 10 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

多執行緒的程式每次執行的順序可能不同，所以有些題目要多按幾次執行才看得出問題。

## 1. 誰先回來？

讀讀看 · 讀完第 2 集

```rust,editable
use std::thread;
use std::time::Duration;

fn main() {
    let mut handles = vec![];
    for i in 1..=3 {
        handles.push(thread::spawn(move || {
            thread::sleep(Duration::from_millis(40 - 10 * i));
            i * 100
        }));
    }
    println!("都出發了");

    for h in handles {
        println!("{}", h.join().expect("失敗"));
    }
}
```

第三條執行緒最早做完。會印出什麼？每次都一樣嗎？

<details>
<summary>提示</summary>

印東西的是誰？它照著什麼順序等？

</details>

<details>
<summary>解答</summary>

```text
都出發了
100
200
300
```

每次都一樣。執行緒完成的順序是 3、2、1，但它們沒有印任何東西，只是回傳數字。印出來的全部是 `main`，而 `main` 照著 `handles` 的順序，一個等完才等下一個。300 早就好了，只是要等前兩個被領走才輪到它。

想讓順序固定，最簡單的方法就是這樣：讓別的執行緒只管計算，由一條執行緒負責收集和印出。

</details>

## 2. 請了幫手，卻沒有變快

修修看 · 讀完第 2 集

三道菜各要 200 毫秒，同時做應該 200 毫秒就好，這段程式卻花了 600 毫秒：

```rust,editable
use std::thread;
use std::time::{Duration, Instant};

fn cook(name: &str) {
    thread::sleep(Duration::from_millis(200));
    println!("{}好了", name);
}

fn main() {
    let start = Instant::now();
    for name in ["飯", "湯", "菜"] {
        let handle = thread::spawn(move || cook(name));
        handle.join().expect("失敗");
    }
    println!("大約 {} 毫秒", start.elapsed().as_millis());
}
```

（`Instant::now()` 記下現在的時間，`elapsed()` 是從那時候到現在過了多久。）

<details>
<summary>提示</summary>

`join` 會停下來等。第二條執行緒是什麼時候才開的？

</details>

<details>
<summary>解答</summary>

剛開完一條就馬上等它結束，等完才開下一條，跟自己一道一道做沒有差別。要先全部開好，再一起等：

```rust
use std::thread;
use std::time::{Duration, Instant};

fn cook(name: &str) {
    thread::sleep(Duration::from_millis(200));
    println!("{}好了", name);
}

fn main() {
    let start = Instant::now();
    let mut handles = vec![];
    for name in ["飯", "湯", "菜"] {
        handles.push(thread::spawn(move || cook(name)));
    }
    for handle in handles {
        handle.join().expect("失敗");
    }
    println!("大約 {} 毫秒", start.elapsed().as_millis());
}
```

這種錯誤編譯器看不出來，結果也是對的，只是白白浪費了時間。

</details>

## 3. 共用的設定

修修看 · 讀完第 6 集

```rust,editable,compile_fail
use std::rc::Rc;
use std::thread;

struct Config {
    shop: String,
    tax: i32,
}

fn main() {
    let config = Rc::new(Config { shop: String::from("小華麵店"), tax: 5 });

    let mut handles = vec![];
    for price in [100, 200] {
        let config = Rc::clone(&config);
        handles.push(thread::spawn(move || {
            println!("{}：{} 元", config.shop, price * (100 + config.tax) / 100);
        }));
    }
    for h in handles {
        h.join().expect("失敗");
    }
}
```

要改幾個地方？改完之後，`Config` 需要自己標上 `Send` 或 `Sync` 嗎？

<details>
<summary>提示</summary>

看錯誤訊息說哪個型別不能送到其他執行緒。

</details>

<details>
<summary>解答</summary>

把 `Rc` 全部換成 `Arc` 就好，一共三個地方：

```rust
use std::sync::Arc;
use std::thread;

struct Config {
    shop: String,
    tax: i32,
}

fn main() {
    let config = Arc::new(Config { shop: String::from("小華麵店"), tax: 5 });

    let mut handles = vec![];
    for price in [100, 200] {
        let config = Arc::clone(&config);
        handles.push(thread::spawn(move || {
            println!("{}：{} 元", config.shop, price * (100 + config.tax) / 100);
        }));
    }
    for h in handles {
        h.join().expect("失敗");
    }
}
```

`Config` 不用改。它的欄位 `String` 和 `i32` 都有 `Send` 和 `Sync`，編譯器會自動替它加上。大家只是讀，所以也不需要鎖。

</details>

## 4. 一起開票

寫寫看 · 讀完第 8 集

有三個投票箱，每個箱子由一條執行緒負責開票，結果記在同一個 `HashMap` 裡：

```rust,ignore
let boxes = vec![
    vec!["貓", "狗", "貓"],
    vec!["狗", "貓"],
    vec!["兔", "貓", "狗"],
];
```

最後印出貓、狗、兔各有幾票。

<details>
<summary>提示</summary>

共享又要修改，用 `Arc<Mutex<HashMap<&str, i32>>>`。計數的寫法是第 8 章第 2 集的 `entry`。

</details>

<details>
<summary>解答</summary>

```rust
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let boxes = vec![
        vec!["貓", "狗", "貓"],
        vec!["狗", "貓"],
        vec!["兔", "貓", "狗"],
    ];

    let counts = Arc::new(Mutex::new(HashMap::new()));
    let mut handles = vec![];
    for votes in boxes {
        let counts = Arc::clone(&counts);
        handles.push(thread::spawn(move || {
            for name in votes {
                let mut counts = counts.lock().expect("鎖壞了");
                *counts.entry(name).or_insert(0) += 1;
            }
        }));
    }
    for h in handles {
        h.join().expect("失敗");
    }

    let counts = counts.lock().expect("鎖壞了");
    for name in ["貓", "狗", "兔"] {
        println!("{} {}", name, counts[name]); // 貓 4、狗 3、兔 1
    }
}
```

還有一種更好的做法：每條執行緒先在自己的 `HashMap` 裡算好，用 `join()` 交回來，最後由 `main` 加在一起。這樣從頭到尾都不需要鎖。能不共享，就不要共享。

</details>

## 5. 賣超過的票

修修看 · 讀完第 8 集

只有 100 張票，由 8 個窗口一起賣，結果卻賣出了一百多張：

```rust,editable
use std::sync::Arc;
use std::sync::atomic::{AtomicI32, Ordering};
use std::thread;
use std::time::Duration;

fn main() {
    let left = Arc::new(AtomicI32::new(100));

    let mut handles = vec![];
    for _ in 0..8 {
        let left = Arc::clone(&left);
        handles.push(thread::spawn(move || {
            let mut sold = 0;
            while left.load(Ordering::SeqCst) > 0 {
                thread::sleep(Duration::from_millis(1)); // 結帳要一點時間
                left.fetch_sub(1, Ordering::SeqCst);
                sold += 1;
            }
            sold
        }));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("失敗");
    }
    println!("賣出 {} 張", total);
}
```

每個操作都是 atomic，也用了最嚴格的 `SeqCst`，為什麼還會賣超過？

<details>
<summary>提示</summary>

只剩最後一張的時候，兩個窗口都看到「還有 1 張」，接下來會怎樣？

</details>

<details>
<summary>解答</summary>

「看看還有沒有」和「賣掉一張」是**兩個**動作，中間有空隙。只剩一張時，好幾個窗口都看到還有票，然後各賣了一張。

要讓檢查和修改變成一件事，最直接的方法是拿著同一把鎖做完：

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let left = Arc::new(Mutex::new(100));

    let mut handles = vec![];
    for _ in 0..8 {
        let left = Arc::clone(&left);
        handles.push(thread::spawn(move || {
            let mut sold = 0;
            loop {
                let mut left = left.lock().expect("鎖壞了");
                if *left == 0 {
                    return sold;
                }
                *left -= 1;
                sold += 1;
            }
        }));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("失敗");
    }
    println!("賣出 {} 張", total); // 一定是 100
}
```

注意這**不是**資料競爭，所以 Rust 不會阻止你。編譯器保證每次讀寫都是完整的，但「哪幾步必須一起完成」只有你知道。

</details>

## 6. 等不到的結尾

修修看 · 讀完第 11 集

這段程式印出三次「收到」之後，就卡住了：

```rust,editable,ignore,mdbook-runnable
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * 100).expect("沒有人在收");
        });
    }

    let mut total = 0;
    for n in rx {
        println!("收到 {}", n);
        total += n;
    }
    println!("總共 {}", total);
}
```

<details>
<summary>提示</summary>

`for n in rx` 要等到什麼時候才會結束？現在還有誰拿著發送端？

</details>

<details>
<summary>解答</summary>

三條執行緒拿的都是 `clone`，原本的 `tx` 還在 `main` 手上。接收端覺得「還有人可能會送東西來」，就一直等下去。

在迴圈之後放掉它就好：

```rust
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();

    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i * 100).expect("沒有人在收");
        });
    }
    drop(tx);

    let mut total = 0;
    for n in rx {
        println!("收到 {}", n);
        total += n;
    }
    println!("總共 {}", total); // 600
}
```

</details>

## 7. 該用哪一個？

想想看 · 讀完第 11 集

下面的情況，你會選哪一種工具？可以選的有 `Arc`、atomic、`Mutex`、`RwLock` 和 channel，也可以搭配使用。

1. 十條執行緒都要查同一份字典，字典從頭到尾不會改變。
2. 統計整個程式一共處理了幾個請求。
3. 一條執行緒讀檔案，讀好一行就交給另一條去分析。
4. 好幾條執行緒要在同一份排行榜上新增和刪除名字。
5. 一份很大的價目表，每秒被查幾千次，一天只更新一次。

<details>
<summary>提示</summary>

先問自己：需要修改嗎？是大家**共用**同一份，還是把東西**交給**下一個人？

</details>

<details>
<summary>解答</summary>

1. 只要 `Arc`。沒有人會改，就不需要任何鎖。
2. atomic。只有一個數字，用 `fetch_add` 最簡單。
3. channel。東西做好就往下交，不需要共用。
4. `Arc<Mutex<...>>`。大家都要修改同一份比較複雜的資料。
5. `Arc<RwLock<...>>`。讀的次數遠多於寫，可以讓大家同時讀。

這些不是唯一的答案。例如第 5 題用 `Mutex` 也是對的，只是查詢的人要排隊。先用簡單的，真的太慢再換。

</details>

## 8. 自己等自己

修修看 · 讀完第 12 集

這段程式什麼都沒有印出來就卡住了（在某些系統上可能會 panic）：

```rust,editable,ignore,mdbook-runnable
use std::sync::Mutex;

fn report(total: &Mutex<i32>) {
    println!("目前 {} 元", *total.lock().expect("鎖壞了"));
}

fn deposit(total: &Mutex<i32>, amount: i32) {
    let mut money = total.lock().expect("鎖壞了");
    *money += amount;
    report(total);
}

fn main() {
    let total = Mutex::new(0);
    deposit(&total, 100);
    deposit(&total, 50);
}
```

單獨看，兩個函數都沒有錯。

<details>
<summary>提示</summary>

呼叫 `report` 的時候，`money` 還在嗎？

</details>

<details>
<summary>解答</summary>

`money` 是一個 guard，要到 `deposit` 結束才會放開鎖。這時候呼叫 `report`，它又要拿同一把鎖，就變成自己等自己。

用大括號讓鎖早點放開：

```rust
use std::sync::Mutex;

fn report(total: &Mutex<i32>) {
    println!("目前 {} 元", *total.lock().expect("鎖壞了"));
}

fn deposit(total: &Mutex<i32>, amount: i32) {
    {
        let mut money = total.lock().expect("鎖壞了");
        *money += amount;
    } // 在這裡放開
    report(total);
}

fn main() {
    let total = Mutex::new(0);
    deposit(&total, 100); // 目前 100 元
    deposit(&total, 50);  // 目前 150 元
}
```

也可以寫 `drop(money);`，或直接寫 `*total.lock().expect("鎖壞了") += amount;`，這一行結束鎖就放開了。

養成習慣：拿著鎖的時候，如果要呼叫別的函數，先想想它會不會也要拿鎖。

</details>

## 9. 不需要 `Arc`

改改看 · 讀完第 13 集

用 `thread::scope` 改寫，把 `Arc` 拿掉：

```rust,editable
use std::sync::Arc;
use std::thread;

fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn main() {
    let pages = Arc::new(vec!["the quick brown fox", "jumps over", "the lazy dog"]);

    let mut handles = vec![];
    for i in 0..pages.len() {
        let pages = Arc::clone(&pages);
        handles.push(thread::spawn(move || count_words(pages[i])));
    }

    let mut total = 0;
    for h in handles {
        total += h.join().expect("失敗");
    }
    println!("{}", total); // 9
}
```

<details>
<summary>提示</summary>

在 `scope` 裡可以直接走訪 `&pages`。結構和原本一樣：先全部開好，再一個一個 `join`。

</details>

<details>
<summary>解答</summary>

```rust
use std::thread;

fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn main() {
    let pages = vec!["the quick brown fox", "jumps over", "the lazy dog"];

    let total = thread::scope(|s| {
        let mut handles = vec![];
        for page in &pages {
            handles.push(s.spawn(move || count_words(page)));
        }

        let mut total = 0;
        for h in handles {
            total += h.join().expect("失敗");
        }
        total
    });
    println!("{}", total); // 9
}
```

這裡還留著一個 `move`。`page` 是迴圈裡的變數，這一圈結束就不在了，所以要把它（一個參考）複製進閉包。它指向的 `pages` 則在 `scope` 外面，一直都在，不需要 `Arc`。

</details>
