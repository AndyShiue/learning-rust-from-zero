# Tokio 以外的 runtime

## 本集目標

知道還有哪些選擇，以及哪些程式碼和 runtime 有關。

## 正文

標準庫只定義了 `Future`、`Poll`、`Context`、`Waker` 和 `Pin`。我們自己做過的 executor、reactor、計時器，全部都屬於 runtime，由函式庫提供。所以不同的需求，可以有不同的 runtime：

- **Tokio**：最多人使用，功能最完整，網路上的資料也最多。
- **smol**：小而簡單，由好幾個小零件組成，適合閱讀原始碼。
- **monoio**、**glommio**：每個核心各自負責自己的工作，不互相搬動，追求極高的 I/O 效能。
- **Embassy**：給微控制器這類小型裝置使用，連作業系統都不需要。

沒有特別的理由，就選 Tokio。

### 哪些程式碼會綁住 runtime？

**不會綁住**，換了 runtime 還是能用：

- `async fn`、`.await`、自己實作的 `Future`。
- `join!`、`select!`、`FuturesUnordered` 這類只負責組合的工具。
- channel 和鎖，它們只需要 `Waker`。

**會綁住**，因為需要 runtime 裡的角色幫忙：

- `tokio::spawn` 需要 Tokio 的 executor。
- `tokio::time::sleep` 需要 Tokio 的計時器。
- `tokio::net` 需要 Tokio 的 reactor。

如果在 Tokio 之外使用後面這些，執行時會 panic，告訴你找不到 runtime。

寫應用程式的話，選定一個就好，不用煩惱這件事。寫函式庫給別人用的時候，才需要考慮要不要支援不同的 runtime。

## 重點整理

- 標準庫只提供介面，runtime 由函式庫提供。
- Tokio 是最常見的選擇，也有適合特殊需求的 runtime。
- 只負責組合的程式碼不會綁住 runtime，`spawn`、計時器和網路會。

恭喜你完成了第 12 章！🎉 你從一個 `async fn` 開始，親手做出了 executor、`Task` 和 reactor，拆開了狀態機，也搞懂了 `Pin`。然後又學會了 channel、`select!`、取消和好好地結束程式。

整份教學的主要內容，到這裡就全部結束了。你已經走完了一條很長的路。後面還有一個附錄，收集了幾個比較少見的主題，有興趣的時候再看就好。
