# 從 12.6 到 12.21，回到 Tokio 前先讀這一頁

走 **C「實務應用」** 路線的讀者，請在讀完 [12.6](chapter12/06_future_trait.md) 後讀這一頁，再接 [12.21〈回到 Tokio〉](chapter12/21_back_to_tokio.md)。如果你照原書順序讀，12.7～12.20 會帶你一步步把原理拆開，這一頁可以留著複習。

## 第一份回應還沒寫完，誰來接第二條連線？

回想 [12.1 的伺服器](chapter12/01_first_async_program.md)。主迴圈用 `listener.accept().await` 等連線，接到之後，用 `tokio::spawn` 把回應的工作交出去。假設第一條連線的 `socket` 暫時寫不進去，這時又有人連上來了。程式怎麼往下跑？

1. **主迴圈可以繼續接連線。** `spawn` 把一個 `Future` 交給 runtime，讓它成為能獨立排程的工作（`Task`）。主迴圈可以回去等下一條連線。就算只有一條執行緒，這兩件事也能輪流前進。
2. **寫不進去，先把執行緒讓出來。** executor 選出可以執行的 `Task`，呼叫裡面那個 `Future` 的 `poll`。跑到 `socket.write_all(response.as_bytes()).await` 時，如果寫入已經成功，程式就能接著跑。若還得等，寫入的 `Future` 會回傳 `Pending`，這個 `Task` 便能暫停，讓 executor 去推進別的工作。
3. **這個工作怎麼知道何時該再試？** 12.6 的 executor 用 `Waker::noop()`，一拿到 `Pending` 就再試一次，很浪費 CPU。實際等待 I/O 的 `Future` 會在回傳 `Pending` 前安排好喚醒。它可以從 `Context` 取得這個 `Task` 的 `Waker`，讓負責通知的一方知道要叫醒誰。若要保存 `Waker`，每次 `poll` 都要以最新的為準。
4. **收到通知，再試一次。** reactor 監看 I/O 事件。當 `socket` 可能又可以寫入時，reactor 透過 `Waker` 通知 runtime，讓這個 `Task` 有機會再被排程。executor 再次 `poll` 時，仍可能拿到 `Pending`。等到 `Ready(value)`，這次操作才有結果，結果也可能是錯誤。已經回傳 `Ready` 的 `Future` 就別再 `poll` 了。

如果把 `tokio::spawn` 拿掉，直接在主迴圈裡執行 `write_all(...).await`，會怎樣？等待期間，其他 `Task` 仍有機會執行。但是主迴圈要等這次寫入結束，才會走到下一次 `accept().await`。**能在 `.await` 暫停，跟把一件事交給另一個 `Task`，有什麼差別？** 想想第二條連線就知道了。

## 到底要等誰完成？

12.21 提到的「手寫版」已經比 12.6 多了幾樣功能。[12.11](chapter12/11_spawn_ready_queue.md) 把可以執行的 `Task` 排進 ready queue（就緒佇列），交給 executor 逐一推進。[12.12](chapter12/12_join_handle.md) 又讓 `spawn` 回傳一個 `JoinHandle`，這樣我們就能等背景工作交出結果。

| 你想知道的事 | 12.12 的手寫版 | Tokio |
| --- | --- | --- |
| 什麼時候開始跑？ | `spawn` 把工作排進 ready queue，等 executor 來執行。 | `spawn` 把工作交給 runtime。你還沒等 handle，工作就可能開始了。 |
| 如果工作回傳 `T`，`handle.await` 會拿到什麼？ | 直接拿到 `T`。 | 拿到 `Result<T, JoinError>`。例如工作 panic 時，等候的一方會拿到 `Err`。 |
| `block_on` 何時回傳？ | 等所有 `Task` 都完成，再回傳指定的 `Future` 的結果。 | `Runtime::block_on` 等傳入的 `Future` 完成就回傳。其他背景工作可能還沒做完。 |

兩個版本的 `block_on` 也有不同的限制。12.12 把傳進去的 `Future` 也交給 `spawn`。Tokio 的 `Runtime::block_on` 則在呼叫它的執行緒上推進這個 `Future`，所以這裡用不著 `tokio::spawn` 要求的 `Send + 'static`。

假設 Tokio 的背景工作會回傳 `Result<String, E>`。你拿到 `Ok(Err(e))`，代表工作順利跑完了，工作裡的操作卻失敗了。外層告訴你有沒有取得工作的回傳值，內層才是那個值。

12.1 的伺服器沒有留下 `tokio::spawn` 回傳的 handle。丟掉一般的 Tokio `JoinHandle` 會放棄透過它取得結果的機會，背景工作仍可能繼續跑。要是 runtime 接著結束，工作也可能來不及做完。想確定拿到結果，就要在結束前用 `handle.await` 等它完成，再檢查它回傳的 `Result`。到了 12.31，還會看到丟掉整個 `JoinSet` 有不同的效果。

## 暫停時要把哪些值留下來？

一個 `Future` 暫停時，得記住執行到哪裡，還要保留繼續執行時會用到的資料。這就是 [12.15 的狀態機](chapter12/15_state_machine.md) 在做的事。讀 `tokio::spawn` 的 `Send + 'static` 限制時，可以分開問兩個問題。這兩項限制都適用於傳進去的 `Future` 和它的輸出。

- **換一條執行緒還能接著做嗎？** 如果 `.await` 之後還要用某個 `Rc`，這個 `Future` 就得保留它。[9.5](chapter9/05_rc_multithread.md) 說過 `Rc` 無法跨執行緒傳送，保存它的 `Future` 也就不符合 `Send`。若在工作內的小區塊建立並用完 `Rc`，只把算出的整數留給後面用，暫停時就不必保留 `Rc`。但若從外面用 `async move` 把 `Rc` 搬進來，`Future` 從建立時就已經持有它了。
- **借來的資料可能提早失效嗎？** [9.3](chapter9/03_send_sync.md) 談過 `'static`。把自己擁有的 `String` 搬進 `Future`，可以讓工作自己保管這份資料。搬進去的若是指向區域變數的參考，參考仍受原本的期限限制。`'static` 這個條件容許工作在呼叫者離開後繼續執行，工作本身隨時都可以結束。

## 後面幾集會用到的觀念

- **12.22～12.23**　耗時的計算如果一直占著執行緒，同一條執行緒就沒空推進其他工作。`join!` 在同一個 `Task` 裡輪流推進固定數量的分支，各分支可以有不同的輸出型別。[12.9 手寫的 `JoinAll`](chapter12/09_naive_join.md) 能在執行時才決定數量，每個分支都輸出 `()`。這兩種寫法都不會自動把阻塞的工作分到其他執行緒。
- **12.27～12.28**　如果直接丟掉一個尚未完成的讀寫 `Future`，它就不會再被 `poll`。已經讀走或寫出的資料不會自動復原。重試前，先想一想操作已經進行到哪裡。這和放棄等待另一個 `Task` 的 handle 要分開看。
- **12.34**　標準庫的 `Future` 和 `Poll` 定義了怎麼詢問進度、怎麼回報。實際的排程、計時和 I/O 通知由 runtime 等元件提供。`Pin` 先記住一點就好，對需要固定位址的值，一旦釘住就得維持它的位置。想知道原因，可以再讀 12.15～12.19。

## 不看上文，試著答答看

1. `socket` 可能又可以寫入了。誰偵測到這件事？誰呼叫 `poll`？收到通知，能確定整份回應都寫完了嗎？
2. 主程式剛用 `tokio::spawn` 送出一份工作，接著就要結束了。怎麼確定拿得到工作的結果？
3. 用 `async move` 把 `Rc` 搬進 `Future`，為什麼 `tokio::spawn` 還是可能拒絕它？

## 核對答案

1. reactor 偵測 I/O 事件，透過 `Waker` 通知 runtime。executor 再次 `poll`，才知道工作能不能繼續。收到通知時，寫入可能還沒完成。想再看一次喚醒流程，可讀 [12.10](chapter12/10_waker.md) 和 [12.13](chapter12/13_mio.md)。
2. 留下 `JoinHandle`，在主程式結束前用 `handle.await` 等它完成，檢查外層 `Result`。若工作本身也回傳 `Result`，再檢查內層的結果。
3. `move` 改變了誰擁有 `Rc`。`Rc` 依然無法跨執行緒傳送，連帶使持有它的 `Future` 不符合 `Send`。

接下來請讀 [12.21〈回到 Tokio〉](chapter12/21_back_to_tokio.md)。如果要告訴 AI 助教你的進度，可以說「我走實務應用路線，讀完了 12.6 和銜接說明，還沒讀 12.7～12.20」。手寫 runtime、推導自我參照與 `Unpin`、非同步遞迴等內容，都可以留到想深入時再讀。
