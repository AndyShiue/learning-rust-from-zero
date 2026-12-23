# `static` 變數

## 本集目標

認識整個程式共用的變數。

## 正文

```rust,editable
static APP_NAME: &str = "我的程式";
const MAX: i32 = 100;

fn main() {
    println!("{} {}", APP_NAME, MAX);
}
```

`static` 和 `const` 寫法很像，差別在於：

- `const`：每個使用的地方，都直接換成那個**值**，沒有固定的位置。
- `static`：整個程式只有**一份**，放在固定的位址，從開始到結束都在。

所以 `static` 的參考是 `'static`。平常用 `const` 就好，真的需要「只有一份」的時候才用 `static`。

### 需要修改的時候

最常見的是全域的計數器。用有內部可變性，而且有 `Sync` 的型別：

```rust,editable
use std::sync::Mutex;
use std::sync::atomic::{AtomicU32, Ordering};

static VISITS: AtomicU32 = AtomicU32::new(0);
static LOG: Mutex<Vec<String>> = Mutex::new(Vec::new());

fn visit(name: &str) {
    VISITS.fetch_add(1, Ordering::Relaxed);
    LOG.lock().expect("鎖壞了").push(name.to_string());
}

fn main() {
    visit("小明");
    visit("小華");
    println!("{} 次", VISITS.load(Ordering::Relaxed));
    println!("{:?}", LOG.lock().expect("鎖壞了"));
}
```

`static` 的東西每條執行緒都看得到，所以一定要有 `Sync`。放 `RefCell` 不能編譯。它本身就是共享的，因此也不需要 `Arc`。

### 不要用 `static mut`

```rust,ignore
static mut COUNT: i32 = 0;

fn increment() {
    unsafe {
        COUNT += 1; // 兩條執行緒同時呼叫，就是資料競爭
    }
}
```

這個 `increment` **本身就是錯的**。它看起來是安全的函數，任何人都能在好幾條執行緒裡同時呼叫，於是造成未定義行為。加上 `unsafe { }` 只是讓它能編譯，沒有讓它變安全。

舊的程式裡會看到 `static mut`，現在都可以用 atomic 或 `Mutex` 代替。

### 少用全域的變數

就算是安全的，全域變數也會讓程式變得難懂：任何地方都可能修改它，測試之間也會互相影響。能用參數傳遞的話，還是用參數比較好。

## 重點整理

- `static` 整個程式只有一份，`const` 則是直接換成值。
- 需要修改時，用 `AtomicXxx` 或 `Mutex`。
- 不要使用 `static mut`。
