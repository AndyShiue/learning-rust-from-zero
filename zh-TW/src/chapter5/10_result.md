# `Result<T, E>`

## 本集目標

表示「可能失敗，而且要說明原因」。

## 正文

`Option` 只說「沒有」，沒說為什麼。把字串轉成數字失敗，是因為裡面有英文字，還是數字太大？這時候要用 `Result`：

```rust,ignore
enum Result<T, E> {
    Ok(T),  // 成功，帶著結果
    Err(E), // 失敗，帶著錯誤的說明
}
```

`T` 是成功時的型別，`E` 是錯誤（error）的型別。它和 `Option` 一樣，可以直接使用：

```rust,editable
fn divide(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("不能除以 0"));
    }
    Ok(a / b)
}

fn main() {
    for b in [2, 0] {
        match divide(10, b) {
            Ok(answer) => println!("答案是 {}", answer),
            Err(message) => println!("失敗：{}", message),
        }
    }
}
```

光看簽名 `-> Result<i32, String>`，就知道這個函數可能失敗，而且會用字串說明原因。

### 第 1 章的謎底

```rust,editable
fn main() {
    println!("{:?}", "42".parse::<i32>());
    println!("{:?}", "abc".parse::<i32>());
    println!("{:?}", "99999999999".parse::<i32>());
}
```

`parse` 回傳的就是 `Result`。成功是 `Ok(數字)`，失敗是 `Err(原因)`。所以才需要在後面接 `.expect("不是數字")`。

`Option` 有的方法，`Result` 大多也有：`expect`、`unwrap`、`unwrap_or`，還有對應的 `is_ok()` 和 `is_err()`。

### 不能假裝沒看到

呼叫了會回傳 `Result` 的函數，卻不理會結果，編譯器會發出警告。錯誤可以選擇不處理，但不能是因為忘記。

### 用 `Option`、`Result` 還是 panic？

- 沒有是很正常的事（查不到這個商品）→ `Option`。
- 可能失敗，而且呼叫的人會想知道原因（讀檔、解析字串）→ `Result`。
- 程式本身寫錯了，繼續跑沒有意義 → panic。

## 重點整理

- `Result<T, E>` 是 `Ok(T)` 或 `Err(E)`，失敗時會帶著原因。
- `parse` 回傳 `Result`，`expect` 把 `Ok` 裡的值取出來，遇到 `Err` 就 panic。
- 預期中的失敗用 `Result`，程式寫錯才用 panic。
