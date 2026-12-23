# `stdin`

## 本集目標

讓程式讀取鍵盤輸入。這一集先照抄，不用理解每個部分。

## 正文

到目前為止，程式裡的值都是我們事先寫好的。這一集讓使用者自己輸入：

```rust,noplayground
fn main() {
    println!("請輸入你的名字：");

    let mut input = String::new();
    std::io::stdin().read_line(&mut input).expect("讀取失敗");

    println!("你好，{}！", input.trim());
}
```

網頁上沒有鍵盤輸入可以讀，所以這段要在自己的電腦上用 `cargo run` 執行。跑起來像這樣：

```ignore
請輸入你的名字：
Andy
你好，Andy！
```

### 先知道每一行的用途

1. `let mut input = String::new();`：準備一個空的文字變數，等一下用來裝輸入。
2. `std::io::stdin().read_line(&mut input).expect("讀取失敗");`：等使用者打一行字、按下 Enter，把那一行放進 `input`。
3. `input.trim()`：去掉前後的空白。使用者按 Enter 時，換行字元也會一起被讀進來，`.trim()` 會順便清掉它。

裡面有好幾個還沒教的符號：`::`、`&mut`、`.expect()`。它們各自牽涉到後面的觀念，現在解釋只會越講越多。先把這三行當成一個**黑盒子**，知道放什麼進去、會得到什麼就好。後面學到的時候，我們會一塊一塊把它拆開。

其實前面的 `println!` 也是這樣用過來的：先會用，再慢慢弄懂。

## 重點整理

- 讀取一行輸入的固定寫法：建立空的 `input`、`read_line`、`.trim()`。
- 現在先照抄，之後會解釋每個部分。
- `.trim()` 會去掉頭尾的空白和換行。
