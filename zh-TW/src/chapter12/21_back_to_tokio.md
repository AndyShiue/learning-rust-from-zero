# 回到 Tokio

## 本集目標

用剛學會的底層知識，重新認識 Tokio。

## 正文

我們做過的東西，Tokio 都有對應：

| 我們的 | Tokio 的 |
|---|---|
| `Executor::spawn` | `tokio::spawn` |
| `JoinHandle` | `tokio::task::JoinHandle` |
| `Executor::block_on` | `Runtime::block_on` |
| `Delay` | `tokio::time::sleep` |
| reactor 與 `Read` | `tokio::net` 裡的各種型別 |

```rust,editable
# extern crate tokio;
#
use std::time::Duration;
use tokio::time::sleep;

async fn add_slowly(a: i32, b: i32) -> i32 {
    sleep(Duration::from_millis(300)).await;
    a + b
}

#[tokio::main]
async fn main() {
    let x = tokio::spawn(add_slowly(1, 2));
    let y = tokio::spawn(add_slowly(10, 20));

    let total = x.await.expect("x 失敗") + y.await.expect("y 失敗");
    println!("{}", total);
}
```

### `JoinHandle` 的小差異

- `.await` 得到的是 `Result`。如果背景的工作 panic 了，不會影響其他工作，而是在這裡得到 `Err`。
- 丟掉 `JoinHandle`，背景的工作**還是會繼續**，只是沒有人等結果。想要停止它，要呼叫 `abort()`。
- `main` 結束時，還沒做完的背景工作就會被丟掉，所以重要的工作一定要等。

### 最常見的錯誤：不是 `Send`

Tokio 預設會用很多條執行緒一起執行 `Task`。一個 `Task` 這次在甲執行緒，暫停之後，下次可能在乙執行緒繼續。所以 `tokio::spawn` 要求整個 `Future` 是 `Send`。

第 15 集說過，跨過 `.await` 的變數會存進狀態機。所以只要有一個**跨過 `.await`** 的變數不是 `Send`，整個 `Future` 就不是 `Send`：

```rust,compile_fail
# extern crate tokio;
#
use std::rc::Rc;
use std::time::Duration;

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        let n = Rc::new(5);
        tokio::time::sleep(Duration::from_millis(10)).await; // n 跨過了這裡
        println!("{}", n);
    });
    handle.await.expect("工作失敗");
}
```

錯誤訊息會說這個 `Future` 不能安全地送到別的執行緒，並指出是哪個變數、跨過了哪個 `.await`。有兩種解決方法：

**一、換成 `Send` 的型別**，例如把 `Rc` 換成 `Arc`。

**二、不要讓它跨過 `.await`**，用大括號讓它早點結束：

```rust,editable
# extern crate tokio;
#
use std::rc::Rc;
use std::time::Duration;

#[tokio::main]
async fn main() {
    let handle = tokio::spawn(async {
        let doubled = {
            let n = Rc::new(5);
            *n * 2
        }; // n 在這裡就消失了
        tokio::time::sleep(Duration::from_millis(10)).await;
        println!("{}", doubled);
    });
    handle.await.expect("工作失敗");
}
```

### `block_on` 沒有這個限制

`Runtime::block_on` 會讓那個 `Future` 一直待在目前的執行緒上，所以不需要 `Send`，也不需要 `'static`。`#[tokio::main]` 的 `main` 本身就是交給 `block_on` 執行的，所以在 `main` 裡面可以使用 `Rc`。

### 選擇執行緒的數量

```rust,editable
# extern crate tokio;
#
#[tokio::main(flavor = "current_thread")]
async fn main() {
    println!("只用一條執行緒");
}
```

- 預設是 `multi_thread`，執行緒的數量通常等於核心數，也可以用 `worker_threads = 4` 指定。
- `current_thread` 只用一條，比較單純，但沒有平行。就算只有一條執行緒，`tokio::spawn` 還是一樣要求 `Send`。

## 重點整理

- Tokio 的 `JoinHandle` 會給 `Result`，因為背景的工作可能 panic。
- `tokio::spawn` 要求 `Send`，所以跨過 `.await` 的變數都要是 `Send`。
- 可以換成 `Arc`，或讓變數在 `.await` 之前就消失。
