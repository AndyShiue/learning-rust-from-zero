# `?` 運算子

## 本集目標

把錯誤往外傳，不用寫一堆 `match`。

## 正文

一個函數裡有好幾個步驟，每一步都可能失敗，而且一失敗就不用繼續：

```rust,editable
fn parse_number(text: &str) -> Result<i32, String> {
    match text.parse::<i32>() {
        Ok(n) => Ok(n),
        Err(_) => Err(format!("「{}」不是數字", text)),
    }
}

fn add(a: &str, b: &str) -> Result<i32, String> {
    let a = match parse_number(a) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    let b = match parse_number(b) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    Ok(a + b)
}

fn main() {
    println!("{:?}", add("1", "2"));
    println!("{:?}", add("1", "二"));
}
```

`add` 真正想說的只有最後一行，其他都在重複「成功就拿出來，失敗就交給呼叫我的人」。

`?` 就是這件事的簡寫：

```rust,editable
# fn parse_number(text: &str) -> Result<i32, String> {
#     match text.parse::<i32>() {
#         Ok(n) => Ok(n),
#         Err(_) => Err(format!("「{}」不是數字", text)),
#     }
# }
#
fn add(a: &str, b: &str) -> Result<i32, String> {
    let a = parse_number(a)?;
    let b = parse_number(b)?;
    Ok(a + b)
}

fn main() {
    println!("{:?}", add("1", "2"));
    println!("{:?}", add("1", "二"));
}
```

`parse_number(a)?` 的意思是：

- 如果是 `Ok(值)`，`?` 之後就是那個值，繼續往下。
- 如果是 `Err(錯誤)`，**立刻 `return Err(錯誤)`**。

讀程式時，每個 `?` 都是一個「可能從這裡提早離開」的記號。只看沒有失敗的那條路，就能很快看懂主要的流程。

### `Option` 也能用

```rust,editable
fn first_plus_last(nums: &[i32]) -> Option<i32> {
    let first = nums.first()?;
    let last = nums.last()?;
    Some(first + last)
}

fn main() {
    println!("{:?}", first_plus_last(&[1, 2, 3])); // Some(4)
    println!("{:?}", first_plus_last(&[]));        // None
}
```

`first()` 和 `last()` 拿第一個和最後一個元素，切片是空的就得到 `None`。遇到 `None`，`?` 就立刻 `return None`。

### 兩個條件

1. **函數自己也要回傳 `Result` 或 `Option`**，不然沒辦法把錯誤交出去。`main` 也可以寫成 `fn main() -> Result<(), String>`，這樣裡面就能用 `?`，失敗時程式會印出錯誤並結束。
2. **錯誤的型別要對得上**。上面先用 `parse_number` 把 `parse` 的錯誤換成 `String`，所以 `add` 才能直接用 `?`。第 19 集會教怎麼讓 `?` 自動轉換。

## 重點整理

- `值?`：成功就取出值，失敗就立刻從函數 return。
- 可以用在 `Result` 和 `Option`。
- 函數的回傳型別必須能裝得下那個錯誤。
