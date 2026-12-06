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
| `async fn` / `.await` / `#[tokio::main]` | 第 12 章第 1 集 | 前面不要主動引入；若讀者問，先說第 12 章會正式教 |
| `Future`（型別名稱與惰性語意） | 第 12 章第 3 集 | 第 12 章第 1～2 集只用使用者視角說「`.await` 等它好」 |
| `poll` / `Poll` / executor | 第 12 章第 6 集 | 第 12 章第 3～5 集可以說 `Future` 要被推動才會前進，但不要拆開輪詢機制與執行器 |
| `Waker` / `Task` / ready queue / reactor | 第 12 章第 10～14 集 | 前面不要提前講底層喚醒與 I/O 事件通知 |
| `Pin` / `Unpin` / `pin!` | 第 12 章第 17～19 集 | 前面只用書中固定句型；不要展開自我參照與 pinning |
| `tokio::spawn` 的 `Send + 'static` | 第 12 章第 21 集 | 前面若出現 `spawn`，只當作「交給 runtime 背景跑」 |
| `spawn_blocking` / `join!` / `select!` / channel / `Stream` / graceful shutdown | 第 12 章第 22～34 集 | 前面只用已讀過的手寫版本或簡化說法 |
