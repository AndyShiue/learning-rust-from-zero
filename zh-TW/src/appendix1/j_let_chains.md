# `let` chains

## 本集目標

在一個 `if` 裡，混用 `let` 和普通的條件。

## 正文

> 補充第 3 章。

```rust,editable
fn main() {
    let input = Some("42");

    if let Some(text) = input {
        if let Ok(n) = text.parse::<i32>() {
            if n > 10 {
                println!("{} 夠大", n);
            }
        }
    }
}
```

三個條件，三層縮排。用 `&&` 可以接成一個：

```rust,editable
fn main() {
    let input = Some("42");

    if let Some(text) = input
        && let Ok(n) = text.parse::<i32>()
        && n > 10
    {
        println!("{} 夠大", n);
    }
}
```

從左到右檢查，**前面取出來的變數，後面就能用**：第二行用了 `text`，第三行用了 `n`。中間有一個不成立就停止，和 `&&` 的短路一樣。

`while let` 也可以：

```rust,editable
fn main() {
    let mut stack = vec![1, 2, 30, 4, 5];
    while let Some(n) = stack.pop()
        && n < 10
    {
        println!("{}", n); // 5、4，遇到 30 就停
    }
}
```

只能用 `&&`，不能用 `||`。因為用「或」的話，沒辦法確定變數到底有沒有拿到。

這是 edition 2024 才有的功能，所以比較舊的程式會看到巢狀的 `if let`。

## 重點整理

- `if let ... && let ... && 條件` 可以把多層 `if` 攤平。
- 前面取出的變數，後面的條件和大括號裡都能用。
- 只能用 `&&` 連接。
