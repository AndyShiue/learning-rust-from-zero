# `while`

## 本集目標

用 `while` 寫出「條件成立就繼續」的迴圈。

## 正文

上一集的倒數，開頭是「如果 `count` 是 0 就 `break`」。這種「先檢查，再決定要不要繼續」的迴圈非常常見，所以有專門的寫法：

```rust,editable
fn main() {
    let mut count = 5;

    while count > 0 {
        println!("{}", count);
        count -= 1;
    }

    println!("發射！");
}
```

`while count > 0` 讀作「**當** `count` 大於 0，就一直做」。每次進入大括號之前都會檢查條件，不成立就離開。效果和上一集一樣，但不用自己寫 `if` 和 `break`。

注意條件的方向反過來了：`loop` 版本寫的是**什麼時候停**，`while` 寫的是**什麼時候繼續**。

### 什麼時候用哪一個？

- 要不要繼續，在每一輪**開頭**就能決定：用 `while`。
- 要做到**一半**才知道該不該停：用 `loop` 加 `break`。

例如「一直請使用者輸入，直到輸入 0 為止」，得先讀取輸入才能判斷，用 `loop` 比較自然：

```rust,no_run
fn main() {
    let mut total = 0;

    loop {
        println!("輸入一個數字，0 結束：");
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("讀取失敗");
        let num = input.trim().parse::<i32>().expect("不是數字");

        if num == 0 {
            break;
        }
        total += num;
    }

    println!("總和是 {}", total);
}
```

## 重點整理

- `while 條件 { ... }`：條件成立就繼續，不成立就離開。
- 每一輪開始前都會檢查條件。
- 開頭就能決定用 `while`，做到一半才能決定用 `loop` + `break`。
