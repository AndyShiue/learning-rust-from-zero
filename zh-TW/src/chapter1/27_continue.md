# `continue`

## 本集目標

跳過迴圈的這一次，直接進入下一次。

## 正文

`break` 是整個迴圈都不做了。如果只是**這一次**不想做，用 `continue`：

```rust,editable
fn main() {
    for i in 1..=10 {
        if i % 2 == 0 {
            continue;
        }
        println!("{}", i);
    }
}
```

`i` 是偶數時，`continue` 會跳過大括號裡剩下的部分，直接換下一個 `i`。所以只印出奇數：1、3、5、7、9。

### 用來先排除不要的

當然也可以把 `println!` 包進 `if i % 2 != 0 { ... }` 裡，結果相同。`continue` 的好處在條件變多時才明顯：先把不要的一個一個排除，後面就可以放心寫，不必一直往內縮排。

```rust,editable
fn main() {
    for i in 1..=30 {
        if i % 2 == 0 {
            continue; // 不要偶數
        }
        if i % 3 == 0 {
            continue; // 不要 3 的倍數
        }
        println!("{}", i);
    }
}
```

### 也能搭配標籤

上一集的標籤，`continue` 也能用：`continue 'outer;` 會跳過**外層**迴圈的這一次，直接進入外層的下一次。

```rust,editable
fn main() {
    'outer: for i in 1..=3 {
        for j in 1..=3 {
            if j == 2 {
                continue 'outer;
            }
            println!("i={}, j={}", i, j);
        }
    }
}
```

## 重點整理

- `continue` 跳過這一次剩下的部分，進入下一次。
- `break` 結束整個迴圈，`continue` 只結束這一次。
- 可以搭配標籤，指定要跳過哪一層的這一次。

恭喜你完成了第 1 章！🎉 記住值、計算、判斷、重複，程式最基本的動作你都會了。下一章我們要學怎麼把程式切成一塊一塊，並一次處理一整排資料。
