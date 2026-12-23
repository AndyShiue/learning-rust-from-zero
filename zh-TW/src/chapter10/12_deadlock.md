# 死鎖

## 本集目標

認識編譯器擋不住的多執行緒問題。

## 正文

甲拿著筆，等著用紙。乙拿著紙，等著用筆。兩個人都不放手，就會永遠等下去。這叫**死鎖**（deadlock）：

```rust,ignore,mdbook-runnable
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

fn main() {
    let pen = Arc::new(Mutex::new("筆"));
    let paper = Arc::new(Mutex::new("紙"));

    let (pen2, paper2) = (Arc::clone(&pen), Arc::clone(&paper));
    let handle = thread::spawn(move || {
        let _paper = paper2.lock().expect("鎖壞了"); // 先拿紙
        thread::sleep(Duration::from_millis(100));
        let _pen = pen2.lock().expect("鎖壞了"); // 等筆
        println!("乙寫完了");
    });

    let _pen = pen.lock().expect("鎖壞了"); // 先拿筆
    thread::sleep(Duration::from_millis(100));
    let _paper = paper.lock().expect("鎖壞了"); // 等紙
    println!("甲寫完了");

    drop((_pen, _paper));
    handle.join().expect("失敗");
}
```

執行之後會一直卡住，什麼都印不出來，只能強制停止。

（變數名稱前面的 `_`，是告訴編譯器「我知道沒有用到」。但值還是會留到作用域結束，所以鎖一直拿著。如果寫成單獨一個 `_`，就會立刻清理，等於沒有拿。）

### 為什麼編譯器不管？

沒有資料競爭，也沒有用到無效的記憶體，每一行都合法，只是大家都在等。這是邏輯上的問題，Rust 沒辦法替你檢查。

### 一個人也會卡住

```rust,ignore,mdbook-runnable
use std::sync::Mutex;

fn main() {
    let m = Mutex::new(5);
    let a = m.lock().expect("鎖壞了");
    let b = m.lock().expect("鎖壞了"); // 等自己放手
    println!("{} {}", *a, *b);
}
```

這種情況可能會永遠等待，也可能會 panic，兩種都不是你想要的。實際的程式不會寫得這麼明顯，常常是拿著鎖去呼叫另一個函數，而那個函數也要拿同一個鎖。

### 怎麼避免？

- **照同樣的順序拿鎖。** 大家都規定先拿筆，再拿紙，就不會互相等待。
- **一次只拿一個。** 需要的資料先複製出來，放開鎖，再拿下一個。
- **拿著的時間越短越好。** 不要拿著鎖去呼叫不熟悉的函數。
- **放進同一個鎖。** 如果兩份資料總是一起用，就放在同一個 `Mutex<(A, B)>` 裡。

## 重點整理

- 死鎖是大家互相等對方放手，永遠不會前進。
- 它不是資料競爭，編譯器不會檢查。
- 用固定的順序拿鎖，並且盡快放開。
