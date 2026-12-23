# `async` 是一種作用

## 本集目標

用熟悉的 `?` 來理解 `.await`。

## 正文

看看這兩段：

```rust,ignore
let n = parse(text)?;       // Result<i32, E> → i32
let data = load(url).await; // Future<Output = Data> → Data
```

後面都有一個小尾巴，把包在裡面的值取出來。它們想表達的事情非常像：

| | `?` | `.await` |
|---|---|---|
| 值被包在 | `Result`、`Option` | `Future` |
| 意思是 | 這個值**可能沒有** | 這個值**可能還沒好** |
| 沒拿到時 | 提早離開函數 | 先暫停，之後再回來繼續 |
| 只能用在 | 回傳 `Result` 或 `Option` 的函數 | `async` 的函數 |

「可能失敗」和「可能要等」，都是一種會影響整個計算過程的**作用**（effect）。小尾巴讓你照著平常的順序寫，把那些麻煩的部分交給編譯器處理。

### 會傳染

`?` 只能用在回傳 `Result` 的函數裡。所以一個函數可能會失敗，呼叫它的函數通常也要回傳 `Result`，一層一層往上。

`.await` 也一樣，只能用在 `async` 裡：

```rust,compile_fail
async fn load() -> i32 {
    42
}

fn show() {
    println!("{}", load().await); // 錯誤：這裡不是 async
}

fn main() {
    show();
}
```

於是 `show` 也要變成 `async fn`，呼叫 `show` 的也是。因為裡面需要暫停，外面就得知道怎麼處理暫停。

那為什麼 `?` 不用標記函數，`.await` 卻要寫 `async` 呢？因為提早離開很簡單，`return` 就行了。暫停則是離開之後，還要能回到原地，變數也都要在。普通的函數做不到，編譯器必須把整個函數改寫成另一種樣子，而 `async` 就是在告訴它：「這個函數需要改寫。」第 15 集會看到改寫後的模樣。

這不是壞事。從簽名就能看出這個函數**可能會等**，就像從 `Result` 看出它可能會失敗。

### 在哪裡結束？

`Result` 不會無止境地往外傳，總有一層用 `match` 處理掉。`Future` 也是，最外層要有人真的去執行它，直到完成：

| 結束的方式 | `Result` | `Future` |
|---|---|---|
| 交給 `main` | `fn main() -> Result<...>` | `#[tokio::main] async fn main()` |
| 自己處理 | `match result { ... }` | `runtime.block_on(future)` |

```rust,editable
# extern crate tokio;
#
async fn load() -> i32 {
    42
}

fn main() {
    let runtime = tokio::runtime::Runtime::new().expect("無法啟動 runtime");
    let n = runtime.block_on(load()); // 停在這裡，直到 load 完成
    println!("{}", n);
}
```

`main` 是普通的函數。`block_on` 收下一個 `Future`，推動它直到完成，再把結果交給你。它就是從普通世界進入非同步世界的門。

`#[tokio::main]` 其實就是幫你寫好這幾行。

## 重點整理

- `.await` 和 `?` 很像，都是把包起來的值取出來，並讓編譯器處理麻煩的情況。
- `.await` 只能用在 `async` 裡，所以 `async` 會一路往上傳。
- 最外層用 `#[tokio::main]` 或 `block_on` 執行。
