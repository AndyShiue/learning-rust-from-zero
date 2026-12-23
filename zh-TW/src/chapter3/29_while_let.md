# `while let`

## 本集目標

只要還符合 pattern，就一直重複。

## 正文

`if let` 是符合就做一次，`while let` 是**只要符合就一直做**：

```rust,editable
enum Step {
    Next(i32),
    Done,
}

fn half(n: i32) -> Step {
    if n % 2 == 0 {
        Step::Next(n / 2)
    } else {
        Step::Done
    }
}

fn main() {
    let mut n = 40;

    while let Step::Next(smaller) = half(n) {
        println!("{} 的一半是 {}", n, smaller);
        n = smaller;
    }

    println!("{} 不能再對半分了", n);
}
```

每一輪開始前，都會重新計算右邊的 `half(n)`，再看看符不符合。40、20、10 都能對半分，到 5 的時候得到 `Done`，不符合，迴圈結束。

「一直拿下一個，直到沒有為止」是很常見的工作：讀檔案的下一行、取出清單裡的下一個、接收下一則訊息。它們共通的形狀就是 `while let`。

## 重點整理

- `while let pattern = 值 { ... }`：符合就執行，然後再檢查一次；不符合就結束。
- 右邊每一輪都會重新計算。
- 適合「一直拿，直到沒有」的工作。
