# 生命週期基礎

## 本集目標

了解函數回傳參考時，`'a` 在說明什麼。

## 正文

第 4 章說過，參考不能活得比它指到的值更久。大部分時候編譯器自己就能檢查，但這個函數它看不懂：

```rust,compile_fail
fn longer(a: &str, b: &str) -> &str { // 錯誤：不知道回傳的參考從哪裡來
    if a.len() > b.len() { a } else { b }
}
#
# fn main() {}
```

函數內容沒有問題，問題出在**呼叫的地方**：

```rust,ignore
let first = String::from("很長的一段文字");
let result;
{
    let second = String::from("短");
    result = longer(&first, &second);
} // second 在這裡消失
println!("{}", result); // 安全嗎？
```

如果 `result` 指到 `first`，沒問題；如果指到 `second`，就落空了。編譯器檢查呼叫的地方時，只看函數的**簽名**，不會去翻內容。而簽名沒有說，回傳的參考和哪個參數有關。

### 用 `'a` 說清楚

```rust,editable
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let first = String::from("很長的一段文字");
    let second = String::from("短");
    println!("{}", longer(&first, &second));
}
```

`'a` 叫做**生命週期參數**，讀作「a 生命週期」。它和 `T` 一樣寫在角括號裡宣告，只是 `T` 代表一種型別，`'a` 代表「一段時間」。

這個簽名可以讀成：「回傳的參考可能來自 `a`，也可能來自 `b`，所以**只有在兩個都還有效的時候才能使用**。」

有了這句話，編譯器就能判斷了：

```rust,compile_fail
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let first = String::from("很長的一段文字");
    let result;
    {
        let second = String::from("短");
        result = longer(&first, &second);
    }
    println!("{}", result); // 錯誤：second 已經不在了
}
```

### 只標有關係的

```rust,editable
fn pick_first<'a>(a: &'a str, _b: &str) -> &'a str {
    a
}

fn main() {
    let first = String::from("第一個");
    let result;
    {
        let second = String::from("第二個");
        result = pick_first(&first, &second);
    }
    println!("{}", result); // 沒問題，和 second 無關
}
```

回傳值只來自 `a`，所以只標 `a`。`_b` 早就消失也不影響。

### 標註不會改變任何事

這點最容易誤會：寫了 `'a`，**不會讓資料活得更久**。它只是在描述既有的關係，讓編譯器能檢查。就像在食品上標示有效日期，不會讓食品變得更耐放。

如果資料真的活得不夠久，要改的是程式，例如把它移到外面，或直接回傳 `String`。

### `'static`

有一個特別的生命週期 `'static`，表示「可以一直有效到程式結束」。寫在程式碼裡的字串就是，它的完整型別是 `&'static str`，因為那個字串就放在程式檔案裡，不會消失。

### 寫法小抄

- `&'a str`、`&'a T`：在 `&` 後面標生命週期。
- `&'a mut T`：放在 `&` 和 `mut` 中間。
- `<'a, T>`：和型別參數一起宣告時，生命週期寫在前面。

## 重點整理

- 編譯器檢查呼叫時只看簽名，所以簽名要說明回傳的參考從哪裡來。
- `'a` 描述參考之間的關係；同時標在好幾個參數上，表示結果只能在它們都有效時使用。
- 標註不會延長任何資料的壽命。
- `'static` 表示可以一直有效到程式結束。
