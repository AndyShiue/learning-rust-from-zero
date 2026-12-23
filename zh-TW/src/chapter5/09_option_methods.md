# `Option` 常用方法

## 本集目標

不用每次都寫 `match`。

## 正文

```rust,editable
fn main() {
    let price: Option<i32> = Some(30);
    let missing: Option<i32> = None;

    println!("{}", price.unwrap_or(0));   // 30
    println!("{}", missing.unwrap_or(0)); // 0

    println!("{}", price.is_some());   // true
    println!("{}", missing.is_none()); // true

    if let Some(p) = price {
        println!("價格是 {}", p);
    }
}
```

- `unwrap_or(預設值)`：有就取出來，沒有就用預設值。
- `is_some()`、`is_none()`：只想知道有沒有。
- `if let Some(x) = ...`：只關心有的情況。

### `unwrap` 和 `expect`：沒有就 panic

```rust,should_panic
fn main() {
    let price: Option<i32> = None;
    let p = price.expect("應該要有價格"); // panic
    println!("{}", p);
}
```

`expect("訊息")` 是「我確定有，直接給我」。猜錯的話，程式會 panic 並顯示那段訊息。`unwrap()` 做一樣的事，只是不能附訊息。

讀程式時看到這兩個方法，就代表作者認為這裡不可能是 `None`。自己寫的時候，除非真的有把握，不然最好處理 `None`。要用的話，`expect` 比 `unwrap` 好，因為出事時看得出原因。

### `Vec` 也會給你 `Option`

用 `nums[10]` 取不存在的元素會 panic。`get` 則是把「可能沒有」交給你決定：

```rust,editable
fn main() {
    let mut nums = vec![10, 20, 30];

    println!("{:?}", nums.get(1));  // Some(20)
    println!("{:?}", nums.get(10)); // None

    // pop 拿走最後一個，空了就給 None
    while let Some(n) = nums.pop() {
        println!("拿出 {}", n);
    }
    println!("{:?}", nums.pop()); // None
}
```

`while let Some(x) = ...` 是非常常見的形狀：一直拿，直到沒有。

### `flatten`：兩層變一層

`Option` 裡面還有 `Option` 的時候，`flatten` 可以把它壓平：

```rust,editable
fn main() {
    let nested: Option<Option<i32>> = Some(Some(5));
    println!("{:?}", nested.flatten()); // Some(5)
}
```

任何一層是 `None`，結果就是 `None`。

## 重點整理

- `unwrap_or(預設值)` 提供備案，`is_some()`、`is_none()` 檢查有沒有。
- `expect("訊息")`、`unwrap()` 遇到 `None` 會 panic。
- `Vec` 的 `get(i)` 和 `pop()` 都會回傳 `Option`。
- `flatten()` 把 `Option<Option<T>>` 變成 `Option<T>`。
