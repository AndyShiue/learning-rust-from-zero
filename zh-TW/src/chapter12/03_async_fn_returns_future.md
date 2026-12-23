# `async fn` 回傳的是 `Future`

## 本集目標

知道呼叫 `async fn` 的時候，裡面其實還沒開始執行。

## 正文

猜猜看會印出什麼：

```rust,editable
# extern crate tokio;
#
async fn make_coffee() -> String {
    println!("開始煮咖啡");
    String::from("拿鐵")
}

#[tokio::main]
async fn main() {
    println!("準備點餐");
    let order = make_coffee(); // 沒有 .await
    println!("已經點餐了");
    let coffee = order.await;
    println!("拿到{}", coffee);
}
```

「已經點餐了」會出現在「開始煮咖啡」**之前**。`make_coffee()` 這一行，連第一句 `println!` 都沒有執行。

### 得到的是一個計畫

呼叫 `async fn` 不會執行內容，而是得到一個 **`Future`**。它描述了「之後要做的事，做完會得到什麼」。

可以把簽名看成這樣：

```rust,ignore
async fn make_coffee() -> String

// 大約等於
fn make_coffee() -> impl Future<Output = String>
```

`order` 的型別不是 `String`，而是一個 `Future`，它完成時會給出 `String`。如果直接拿 `order` 當文字用，編譯器會告訴你型別不對。

### 懶惰的 `Future`

第 6 章第 15 集的迭代器也是這樣：呼叫 `map` 什麼都不會發生，要有人來拿，才會開始算。`Future` 一樣是**懶惰**的，要有人推動，它才會前進。

最常見的推動方式就是 `.await`。沒有任何人推動，就永遠不會執行：

```rust,editable
# extern crate tokio;
#
async fn save() {
    println!("存檔了");
}

#[tokio::main]
async fn main() {
    save(); // 忘了 .await，編譯器會警告
    println!("結束");
}
```

「存檔了」永遠不會出現。像這樣直接丟掉，編譯器會提醒你。但如果先存進變數 `let f = save();`，然後就忘了它，警告的內容可能不一樣，結果則是一樣的：沒有執行。

所以，當非同步的程式「好像沒有做事」，先檢查有沒有忘記 `.await`。

有些語言的非同步函數，一呼叫就會自己在背景跑起來，Rust 不會。好處是沒有隱藏的成本，要不要執行、什麼時候執行，全部由你決定。

## 重點整理

- 呼叫 `async fn` 會得到 `Future`，內容還沒有執行。
- `Future` 是懶惰的，要被 `.await` 或其他方式推動，才會前進。
- 程式好像沒做事時，先檢查有沒有忘記 `.await`。
