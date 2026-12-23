# 安裝 Rust

## 本集目標

把 Rust 裝到你的電腦上，確認它可以用。

## 正文

哈囉！歡迎來到第一集。今天什麼程式都還不寫，先把工具準備好。就像煮菜之前，總得先有鍋子。

如果你只想先讀讀看，也可以跳過這一集：網頁版的範例大多能直接在瀏覽器裡執行，等想在自己的電腦上寫程式時再回來安裝。

### 安裝 rustup

Rust 官方的安裝工具叫 **rustup**，編譯器和相關的工具都由它安裝和更新。用瀏覽器打開這個網址：

```ignore
https://rustup.rs
```

- **Windows**：下載 `rustup-init.exe`，雙擊執行，照著畫面按 Enter 選預設值。如果它說你的電腦缺少 Visual Studio 的 C++ 工具，就依照提示一起裝起來。
- **macOS / Linux**：打開終端機（Terminal），貼上這行指令，再按 Enter 選預設值：

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

macOS 和 Linux 也需要系統的開發工具，才能把程式組合起來。大部分的電腦已經有了；如果之後編譯時說找不到 `cc` 或 `linker`，macOS 請執行 `xcode-select --install`，Ubuntu 請執行 `sudo apt install build-essential`。

**終端機**是一個用打字來操作電腦的視窗。Windows 的使用者可以在開始功能表搜尋「終端機」或「PowerShell」。

### 確認安裝成功

裝完之後，**重新打開**一個終端機。這一步很重要，安裝前就開著的視窗可能還找不到剛裝好的工具。接著輸入：

```bash
rustc --version
```

如果出現類似這樣的一行字，就代表裝好了：

```ignore
rustc 1.XXX.X (xxxxxxx 20XX-XX-XX)
```

`rustc` 是 Rust 的**編譯器**，負責把你寫的程式變成電腦能執行的東西。下一集會再談它，現在只要確定它有回應就夠了。

## 重點整理

- 用 **rustup** 安裝 Rust；如果它說缺少系統的開發工具，就依照提示一起裝。
- 裝完要重新開一個終端機，再用 `rustc --version` 確認。
- `rustc` 是 Rust 的編譯器。
