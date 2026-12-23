# 閉包種類的推斷

## 本集目標

判斷一個閉包是 `Fn`、`FnMut` 還是 `FnOnce`。

## 正文

我們從來沒告訴 Rust 閉包是哪一種。它會看**內容對捕捉的變數做了什麼**，自己決定：

| 內容做的事 | 種類 |
|---|---|
| 只有讀取，或根本沒捕捉 | `Fn` |
| 有修改 | `FnMut` |
| 有把東西搬走 | `FnOnce` |

```rust,editable
fn main() {
    let name = String::from("小明");
    let mut count = 0;
    let gift = String::from("蛋糕");

    let greet = || println!("你好，{}", name); // Fn：只有讀
    let mut add = || count += 1; // FnMut：有修改
    let give = || gift; // FnOnce：搬走了

    greet();
    greet();
    add();
    add();
    println!("送出{}", give());
    println!("{}", count);
}
```

### 做了好幾件事

捕捉了很多變數時，**看要求最高的那個**。讀了 `name` 又修改 `count`，就是 `FnMut`。這和寫方法一樣，只要有一個欄位要改，就得用 `&mut self`。

### 能呼叫很多次的，也能只呼叫一次

- `Fn` 的閉包可以呼叫很多次，那只呼叫一次當然也行。
- `FnMut` 也一樣，可以只呼叫一次。
- 反過來不行。`FnOnce` 不能保證第二次還能呼叫。

所以第 2 集的 `retain`，不能收會把東西搬走的閉包：

```rust,compile_fail
fn main() {
    let label = String::from("移除");
    let mut log = Vec::new();
    let mut scores = vec![85, 42, 30];

    scores.retain(|s| {
        if *s < 60 {
            log.push(label); // 錯誤：第二次呼叫時 label 已經不在了
        }
        *s >= 60
    });
}
```

`retain` 每個元素都要問一次，但這個閉包只能回答一次。改成 `label.clone()` 就可以。

## 重點整理

- 編譯器根據閉包的內容決定種類，不用自己標。
- 只讀是 `Fn`，會修改是 `FnMut`，會搬走是 `FnOnce`。
- `Fn` 可以用在任何地方；`FnOnce` 只能用在只呼叫一次的地方。
