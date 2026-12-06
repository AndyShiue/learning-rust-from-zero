# PROGRESS-PART2.md — 第二部進度門檻

> **AI，這份文件是 `GUIDE.md` 的附屬資料。** 讀者目前在第二部（第 9～12 章、附錄二）時，用這份判斷哪些語法能用；讀者在第一部時改讀 `PROGRESS-PART1.md`。

第二部預設讀者已讀完第一部與附錄一，所以第一部教過的內容都可以使用。細節以 `SUMMARY.md` 和對應章節檔案為準。下方門檻適用於一般符合進度的回答；若符合 `GUIDE.md` 2.5「確實必要或讀者明確要求」的例外，門檻則用來判斷哪些內容必須減到最少，並清楚標明之後才會教。

## 各章讀完可用的主要概念

| 讀完 | 可使用的主要概念 |
| --- | --- |
| 第 9 章 | 指標、執行緒、`Send`/`Sync`、`Arc`、atomic、`Mutex`/`RwLock`、`mpsc`、死鎖 |
| 第 10 章 | `dyn Trait`、`const fn`、運算子重載、`as` 轉型、attribute、巨集、`unsafe`、`static`、FFI |
| 第 11 章 | 集合（`HashMap` 等）、排序、`std::env`/`path`、檔案 I/O、錯誤處理（`thiserror`/`anyhow`） |
| 第 12 章 | `async`/`.await`、手寫 executor 與 reactor、`Pin`、Tokio 工具（`spawn`、`select!`、channel） |
| 附錄二 | 第二部的補充，例如 `'a: 'b`、HRTB、variance、`PhantomData`、GAT、`async` 閉包、`use` bound |

## 精確語法門檻

| 內容 | 第一次正式可用 | 在那之前怎麼辦 |
| --- | --- | --- |
| `dyn Trait` / `Box<dyn Trait>` | 第 10 章第 1 集 | 用 `enum` 列出所有可能，或用泛型、`impl Trait` |
| `as` 型別轉換 | 第 10 章第 8 集 | 用第 5 章第 19 集的 `From` 轉換（例如 `f64::from(x)`），或範例一開始就用同一種型別 |
| `sort_by` / `cmp` / `Ordering` | 第 11 章第 2 集 | 型別有 `Ord` 時用 `.sort()`（第 5 章第 31 集）；其他比較與排序用 `if` 自己比 |
| `HashMap` / `HashSet` | 第 11 章第 3～4 集 | 用 `Vec` 搭配 tuple 或 `struct` |
| `std::env::args` / `process::exit` / `eprintln!` | 第 11 章第 6 集 | 輸入用讀取輸入的固定句型，訊息用 `println!` |
| `std::fs` 檔案讀寫 | 第 11 章第 9 集 | 資料直接寫在程式裡，或從 stdin 讀 |

## 第 12 章逐集進度

第 12 章以前不要主動引入 `async`，若讀者問起，先說第 12 章會正式教。下表按目錄編號列出每集新增的內容。前面若已示範過某個寫法，可以沿用當時的用法和解釋，等讀到詳講原理的那一集再展開。

| 集數 | 從這一集起可以用或解釋的內容 |
| --- | --- |
| 12.1 | `async fn`、`.await`、`#[tokio::main]`。`tokio::spawn` 先理解成「交給 runtime 在背景跑」。 |
| 12.2 | `async` 適合的情境、並行與平行。前兩集只需說「`.await` 等它好」。 |
| 12.3 | `Future` 的名稱與惰性。第 3～5 集可以說 `Future` 要被推動才會前進，先不拆解輪詢機制。 |
| 12.4 | 把 `.await` 和 `?` 放在一起看，理解 `async` 是一種作用。 |
| 12.5 | `async` block。 |
| 12.6 | `Future` `trait`、`poll`、`Poll` 與最陽春的 executor。`Pin<&mut Self>` 先當成「受限的 `&mut Self`」，可沿用 `Box::pin`、`.as_mut()` 和 `Waker::noop()`。 |
| 12.7 | 手寫會回傳 `Pending` 的 `Delay`。 |
| 12.8 | 用 `.await` 等待 `Delay`，觀察暫停與恢復。 |
| 12.9 | 手寫 `JoinAll`，並行推進多個 `Future`。Tokio 的 `join!` 到第 23 集才教。 |
| 12.10 | 用 `Thread` 和 `Waker` 喚醒 executor、`poll` 的兩條契約。 |
| 12.11 | 手寫 executor 的 `Task`、`spawn` 與 ready queue。 |
| 12.12 | 手寫可用 `.await` 等待的 `JoinHandle`。 |
| 12.13 | `mio`、I/O 事件通知與 reactor 的角色。 |
| 12.14 | 手寫 reactor，把 I/O 事件接到 `Waker`。 |
| 12.15 | `async fn` 背後的狀態機、跨 `.await` 保存的區域變數。 |
| 12.16 | 自我參照的 `Future` 被 move 時的風險。可以用本集的例子說明型別沒實作 `Unpin` 時，為什麼 `Pin::new` 會編譯失敗。 |
| 12.17 | `Pin` 如何限制 move、為什麼 `poll` 要用 `Pin<&mut Self>`。 |
| 12.18 | `Unpin` 的原理，以及 `Pin::new`、`get_mut` 的限制。 |
| 12.19 | 用 `pin!` 在 stack 上釘住 `Future`。 |
| 12.20 | 用 `Box::pin` 讓 `async fn` 能遞迴呼叫自己。 |
| 12.21 | `tokio::spawn` 的 `Send + 'static` 限制、Tokio 的 `JoinHandle`、`block_on` 與 runtime 模式。 |
| 12.22 | 用 `spawn_blocking` 處理會阻塞執行緒的工作。 |
| 12.23 | 用 `join!` 在同一個 `Task` 裡等待所有分支完成。 |
| 12.24 | `Semaphore` 與 backpressure。 |
| 12.25 | Tokio 的 `mpsc` channel。第 9 章第 11 集教的是標準庫的 `mpsc`。 |
| 12.26 | `oneshot`、`watch` 與 `broadcast`。 |
| 12.27 | `AsyncRead`、`AsyncWrite`、取消與 cancellation safety。 |
| 12.28 | `select!` 的分支選擇與取消。 |
| 12.29 | Tokio 的 `Mutex`、`RwLock` 與 `Notify`。 |
| 12.30 | `Stream` 與走訪方式。 |
| 12.31 | `JoinSet` 與 `FuturesUnordered`。 |
| 12.32 | graceful shutdown、收尾期限與 `CancellationToken`。 |
| 12.33 | `#[tokio::test]` 與虛擬時間。 |
| 12.34 | Tokio 以外的 runtime、如何分辨程式碼是否依賴特定 runtime。 |
