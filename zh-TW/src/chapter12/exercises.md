# 第 12 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 需要 `async` 嗎？

想想看 · 讀完第 2 集

下面的工作，適合用 `async`、多執行緒，還是普通的程式？

1. 從 500 個網址下載圖片。
2. 把 500 張已經下載好的圖片縮小。
3. 讀一個設定檔，檢查格式，印出結果。
4. 一個聊天室，同時有一萬個人連著，但大部分的人都很安靜。

<details>
<summary>提示</summary>

時間花在哪裡？是在等別人，還是自己在忙？

</details>

<details>
<summary>解答</summary>

1. `async`。幾乎都在等網路。
2. 多執行緒。處理器全程都在計算，讓更多核心一起做才會變快。
3. 普通的程式。只有一件事要做，用 `async` 只是變複雜。
4. `async`。一萬條連線大多在等待，正是它擅長的。

1 和 2 如果要接在一起做，可以混合使用：用 `async` 下載，再把縮小的工作交給專門計算的執行緒。第 22 集會看到怎麼做。

</details>

## 2. 兩個計畫

讀讀看 · 讀完第 3 集

```rust,editable
# extern crate tokio;
#
async fn wash(name: &str) -> usize {
    println!("洗{}", name);
    name.chars().count()
}

#[tokio::main]
async fn main() {
    let a = wash("杯子");
    let b = wash("平底鍋");
    println!("準備好了");
    let y = b.await;
    let x = a.await;
    println!("{} {}", x, y);
}
```

<details>
<summary>提示</summary>

`wash("杯子")` 這一行執行的時候，會印出東西嗎？

</details>

<details>
<summary>解答</summary>

```text
準備好了
洗平底鍋
洗杯子
2 3
```

前兩行只是做出兩個計畫，什麼都還沒洗。之後先 `.await` 的是 `b`，所以先洗平底鍋。順序由 `.await` 決定，不是由建立的順序決定。

</details>

## 3. 發射不了的火箭

修修看 · 讀完第 10 集

這是一個自己寫的 `Future`，每次 `poll` 就倒數一個數字。它印出 3 之後，就永遠卡住了：

```rust,editable,ignore,mdbook-runnable
# extern crate tokio;
#
use std::pin::Pin;
use std::task::{Context, Poll};

struct Countdown {
    n: u32,
}

impl Future for Countdown {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, _cx: &mut Context) -> Poll<&'static str> {
        if self.n == 0 {
            Poll::Ready("發射！")
        } else {
            println!("{}", self.n);
            self.n -= 1;
            Poll::Pending
        }
    }
}

#[tokio::main]
async fn main() {
    println!("{}", Countdown { n: 3 }.await);
}
```

如果把它交給第 6 集那個最簡單的 `block_on`，反而可以正常發射。為什麼？

<details>
<summary>提示</summary>

第 10 集的第一條規則：回傳 `Pending` 之前，要做什麼？

</details>

<details>
<summary>解答</summary>

它回傳了 `Pending`，卻沒有安排任何人來叫醒。Tokio 沒有收到通知，就不會再來 `poll`。第 6 集的 `block_on` 會一直問個不停，不需要通知，所以剛好沒事。

這個 `Future` 隨時都可以再往前一步，所以回傳之前，立刻通知就好：

```rust
# extern crate tokio;
#
use std::pin::Pin;
use std::task::{Context, Poll};

struct Countdown {
    n: u32,
}

impl Future for Countdown {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context) -> Poll<&'static str> {
        if self.n == 0 {
            Poll::Ready("發射！")
        } else {
            println!("{}", self.n);
            self.n -= 1;
            cx.waker().wake_by_ref(); // 我還可以繼續，請再來一次
            Poll::Pending
        }
    }
}

#[tokio::main]
async fn main() {
    println!("{}", Countdown { n: 3 }.await);
}
```

（`wake_by_ref()` 和 `wake()` 一樣是通知，只是不會拿走 `Waker`。）

真正在等待別的事情時，不能這樣立刻通知，不然又會變成「到了沒？到了沒？」。

</details>

## 4. 少了一行會怎樣？

想想看 · 讀完第 11 集

回頭看第 11 集的 executor。下面三個地方，如果**只**拿掉那一行，執行時會看到什麼？

1. `Executor::spawn` 裡的 `task.wake();`
2. `Delay` 的計時執行緒裡的 `waker.wake();`
3. `Wake for Task` 裡的 `self.executor.unpark();`

<details>
<summary>提示</summary>

每一題都問自己：這時候清單裡有東西嗎？executor 醒著嗎？

</details>

<details>
<summary>解答</summary>

三個都會卡住，但卡在不同的地方：

1. **什麼都沒印出來。** 工作沒有排進清單。executor 看到清單是空的，又知道還有三個沒完成，就去睡覺了。沒有 `poll` 過，就沒有人會叫醒它。
2. **印出三次「開始」。** 第一輪都有 `poll` 到，但時間到了之後沒有人通知，清單永遠是空的。
3. **也是印出三次「開始」。** 和第 2 個不同的是，時間到了，工作確實排進清單了，但 executor 還在睡，沒有人告訴它。（`park` 偶爾會自己醒來，所以運氣好的話，還是有可能繼續。）

所以「叫醒」其實是兩件事：**排進清單**，還有**把 executor 吵醒**，缺一不可。

</details>

## 5. 要記住什麼？

想想看 · 讀完第 15 集

```rust,ignore
async fn order(id: u32) -> String {
    let name = find_name(id).await; // 停留點一
    let length = name.chars().count();
    println!("名字有 {} 個字", length);
    let price = find_price(id).await; // 停留點二
    format!("{}：{} 元", name, price)
}
```

停在這兩個地方的時候，狀態機各需要記住哪些變數？

<details>
<summary>提示</summary>

只看停留點**後面**還會用到誰。

</details>

<details>
<summary>解答</summary>

- **停留點一**：`id`。後面的 `find_price(id)` 還要用。
- **停留點二**：`name`。最後一行要用。`length` 已經印完了，`id` 也交給 `find_price` 了，都不用再記。

除了這些，每個停留點還要存著正在等的那個 `Future`，也就是 `find_name(id)` 或 `find_price(id)` 自己的狀態機。

</details>

## 6. 誰先結束？

讀讀看 · 讀完第 23 集

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn work(name: &str, millis: u64) {
    println!("{}開始", name);
    sleep(Duration::from_millis(millis)).await;
    println!("{}結束", name);
}

#[tokio::main]
async fn main() {
    tokio::join!(work("甲", 200), work("乙", 100));
    println!("---");
    work("甲", 200).await;
    work("乙", 100).await;
}
```

印出什麼？上下兩段各花多少時間？

<details>
<summary>提示</summary>

上面是一起等，下面是一個等完才等下一個。

</details>

<details>
<summary>解答</summary>

```text
甲開始
乙開始
乙結束
甲結束
---
甲開始
甲結束
乙開始
乙結束
```

上面大約 200 毫秒，由最慢的決定。下面是 200 + 100 = 300 毫秒。

</details>

## 7. 快一點的首頁

改改看 · 讀完第 23 集

這個首頁要準備三樣東西，現在大約需要 600 毫秒。它們之間沒有關係，請讓它在 300 毫秒左右完成：

```rust,editable
# extern crate tokio;
#
use std::time::{Duration, Instant};
use tokio::time::sleep;

async fn load_user() -> String {
    sleep(Duration::from_millis(100)).await;
    String::from("小美")
}

async fn load_news() -> Vec<&'static str> {
    sleep(Duration::from_millis(300)).await;
    vec!["明天放假", "食堂換菜單"]
}

async fn load_unread() -> usize {
    sleep(Duration::from_millis(200)).await;
    3
}

#[tokio::main]
async fn main() {
    let start = Instant::now();

    let user = load_user().await;
    let news = load_news().await;
    let unread = load_unread().await;

    println!("{} {:?} {}", user, news, unread);
    println!("大約 {} 毫秒", start.elapsed().as_millis());
}
```

如果 `load_unread` 需要先知道 `user` 是誰，又該怎麼寫？

<details>
<summary>提示</summary>

沒有關係的可以一起等。有先後關係的，寫在同一個 `async` block 裡。

</details>

<details>
<summary>解答</summary>

改這三行就好：

```rust,ignore
let (user, news, unread) = tokio::join!(load_user(), load_news(), load_unread());
```

如果 `load_unread` 需要 `user`，這兩個就一定要照順序，但它們還是可以和 `load_news` 一起進行：

```rust,ignore
let ((user, unread), news) = tokio::join!(
    async {
        let user = load_user().await;
        let unread = load_unread(&user).await;
        (user, unread)
    },
    load_news(),
);
```

100 + 200 和 300 同時進行，總共還是大約 300 毫秒。`async` block 裡面照順序，`join!` 外面一起等，兩種可以自由組合。

</details>

## 8. 四種 channel

想想看 · 讀完第 26 集

`mpsc`、`oneshot`、`watch`、`broadcast`，各適合哪一種情況？

1. 溫度計每秒量一次，畫面只要顯示目前的溫度。
2. 很多個使用者上傳照片，由一個工作負責一張一張處理。
3. 請資料庫的工作查一筆資料，等它回答。
4. 聊天室裡，有人說話時，每個人都要收到每一句。

<details>
<summary>提示</summary>

會有很多個接收的人嗎？可以漏掉中間的嗎？

</details>

<details>
<summary>解答</summary>

1. `watch`。只在乎最新的，漏掉中間幾次沒有關係。
2. `mpsc`。很多人送，一個人處理，每張都處理一次。設好容量，還能避免照片堆積太多。
3. `oneshot`。一個問題，一個答案。（問題本身通常是用 `mpsc` 送過去的。）
4. `broadcast`。每個人都要收到每一句。

</details>

## 9. 再試一次

寫寫看 · 讀完第 27 集

這個伺服器前兩次都很慢，第三次才正常：

```rust,ignore
async fn ask(attempt: u32) -> &'static str {
    let millis = if attempt < 3 { 500 } else { 50 };
    sleep(Duration::from_millis(millis)).await;
    "你好"
}
```

寫一個 `ask_with_retry`：每次最多等 100 毫秒，沒有回應就再試，最多試 5 次。成功就回傳 `Some(答案)`，全部失敗就回傳 `None`。

<details>
<summary>提示</summary>

`timeout(時間, ask(attempt)).await` 會得到 `Result`。

</details>

<details>
<summary>解答</summary>

```rust
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn ask(attempt: u32) -> &'static str {
    let millis = if attempt < 3 { 500 } else { 50 };
    sleep(Duration::from_millis(millis)).await;
    "你好"
}

async fn ask_with_retry() -> Option<&'static str> {
    for attempt in 1..=5 {
        match timeout(Duration::from_millis(100), ask(attempt)).await {
            Ok(answer) => return Some(answer),
            Err(_) => println!("第 {} 次沒有回應", attempt),
        }
    }
    None
}

#[tokio::main]
async fn main() {
    println!("{:?}", ask_with_retry().await); // 失敗兩次之後，Some("你好")
}
```

`timeout` 時間到的時候，會把 `ask` 丟掉，也就是取消它，所以不會有上一次的 `ask` 還在背後繼續等。

真正的程式通常還會在兩次之間休息一下，而且越休息越久，免得對方已經忙不過來，大家還一直敲門。

</details>

## 10. 下不了班

修修看 · 讀完第 28 集

這個工人應該在 350 毫秒之後下班，但他每次都把十件工作全部做完才走：

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(10);
    tokio::spawn(async move {
        for i in 1..=10 {
            sleep(Duration::from_millis(100)).await;
            if tx.send(i).await.is_err() {
                break;
            }
        }
    });

    loop {
        tokio::select! {
            Some(job) = rx.recv() => println!("做第 {} 件", job),
            _ = sleep(Duration::from_millis(350)) => {
                println!("下班");
                break;
            }
        }
    }
}
```

<details>
<summary>提示</summary>

`sleep(...)` 是在迴圈的裡面還是外面建立的？每一圈結束時，輸的那個 `Future` 會怎樣？

</details>

<details>
<summary>解答</summary>

每做完一件，這一圈的 `sleep` 就被取消了，下一圈又建立一個新的，重新從 350 毫秒開始倒數。只要工作每 100 毫秒來一件，就永遠等不到它。

把期限放在迴圈外面，只建立一次，每一圈借用同一個：

```rust
# extern crate tokio;
#
use std::pin::pin;
use std::time::Duration;
use tokio::sync::mpsc;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let (tx, mut rx) = mpsc::channel(10);
    tokio::spawn(async move {
        for i in 1..=10 {
            sleep(Duration::from_millis(100)).await;
            if tx.send(i).await.is_err() {
                break;
            }
        }
    });

    let mut off_work = pin!(sleep(Duration::from_millis(350)));
    loop {
        tokio::select! {
            Some(job) = rx.recv() => println!("做第 {} 件", job),
            _ = &mut off_work => {
                println!("下班");
                break;
            }
        }
    }
}
```

原本的寫法也不是永遠都錯。如果想要的是「**連續** 350 毫秒沒有新工作就下班」，那就剛好應該每一圈重新倒數。

</details>

## 11. 帶著鎖去存檔

修修看 · 讀完第 29 集

```rust,editable,compile_fail
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

async fn save(total: i32) {
    tokio::time::sleep(Duration::from_millis(10)).await;
    println!("存檔：{}", total);
}

async fn record(scores: Arc<Mutex<Vec<i32>>>, score: i32) {
    let mut list = scores.lock().expect("鎖壞了");
    list.push(score);
    save(list.iter().sum()).await;
}

#[tokio::main]
async fn main() {
    let scores = Arc::new(Mutex::new(vec![90, 80]));
    let handle = tokio::spawn(record(Arc::clone(&scores), 70));
    handle.await.expect("工作失敗");
}
```

不要換成 Tokio 的 `Mutex`，請修好 `record`。

<details>
<summary>提示</summary>

存檔的時候，真的還需要那個 `list` 嗎？需要的只有一個數字。

</details>

<details>
<summary>解答</summary>

```rust
# extern crate tokio;
#
use std::sync::{Arc, Mutex};
use std::time::Duration;

async fn save(total: i32) {
    tokio::time::sleep(Duration::from_millis(10)).await;
    println!("存檔：{}", total);
}

async fn record(scores: Arc<Mutex<Vec<i32>>>, score: i32) {
    let total = {
        let mut list = scores.lock().expect("鎖壞了");
        list.push(score);
        list.iter().sum()
    }; // 鎖在這裡放開
    save(total).await;
}

#[tokio::main]
async fn main() {
    let scores = Arc::new(Mutex::new(vec![90, 80]));
    let handle = tokio::spawn(record(Arc::clone(&scores), 70));
    handle.await.expect("工作失敗"); // 存檔：240
}
```

先在鎖裡面把需要的東西算好，帶著結果離開，再去做慢的事。這樣不只能編譯，別人也不用等你存檔。

不過要想清楚：放開鎖到存檔之間，別人可能又加了新的分數。這裡沒關係，但如果「修改」和「存檔」一定要綁在一起，不能有人插隊，才真的需要 Tokio 的 `Mutex`。

</details>
