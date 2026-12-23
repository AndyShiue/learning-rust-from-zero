# `async` block

## 本集目標

不寫函數，直接在原地建立一個 `Future`。

## 正文

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let task = async {
        println!("在區塊裡面");
        1 + 2
    };

    println!("還沒開始");
    let n = task.await;
    println!("{}", n);
}
```

`async { ... }` 建立一個 `Future`，最後一個表達式就是完成時的值。和 `async fn` 一樣，沒有人推動就不會執行。

它和 `async fn` 的關係，很像閉包和函數：想重複使用、有名字的，寫成 `async fn`；只在這裡用一次的，寫成 `async` block。

### `async move`

它也和閉包一樣，可以使用外面的變數，預設是借用。要交給別人執行時，通常要加上 `move` 拿走所有權：

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let name = String::from("小明");

    let handle = tokio::spawn(async move {
        println!("嗨，{}", name);
        name.len()
    });

    println!("{}", handle.await.expect("工作失敗"));
}
```

`tokio::spawn` 和 `thread::spawn` 很像，背景的工作可能活得比目前的函數久，所以不能只是借用。

### `?` 在 `async` block 裡

`async` block 自己就是一個範圍，`return` 和 `?` 只會離開這個區塊，不會離開外面的函數：

```rust,editable
# extern crate tokio;
#
#[tokio::main]
async fn main() {
    let result: Result<i32, std::num::ParseIntError> = async {
        let a: i32 = "10".parse()?;
        let b: i32 = "二十".parse()?;
        Ok(a + b)
    }
    .await;

    println!("{:?}", result);
}
```

型別要在外面寫清楚，因為 `async` block 沒有地方可以標註回傳型別。

在普通的程式裡，也可以用類似的技巧：寫一個閉包，然後立刻呼叫，`(|| { ... })()`，裡面的 `?` 就只會離開閉包。不過普通的閉包不能暫停，裡面不能寫 `.await`，所以這裡需要 `async` block。

## 重點整理

- `async { ... }` 在原地建立一個 `Future`。
- `async move { ... }` 會拿走使用到的變數，常搭配 `spawn`。
- 裡面的 `?` 和 `return` 只會離開這個區塊。
