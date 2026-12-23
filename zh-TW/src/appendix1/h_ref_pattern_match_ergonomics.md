# `ref` pattern 與 `match` ergonomics

## 本集目標

了解 `match` 一個參考時發生了什麼事，並看懂舊程式的 `ref`。

## 正文

> 補充第 3、4 章。

### `match` 一個參考

```rust,editable
fn main() {
    let name = Some(String::from("小明"));

    match &name {
        Some(n) => println!("嗨，{}", n), // n 是 &String
        None => println!("沒有名字"),
    }

    println!("{:?}", name); // 還在
}
```

仔細想想會覺得奇怪：`&name` 的型別是 `&Option<String>`，但 pattern 寫的是 `Some(n)`，前面沒有 `&`。

這是 Rust 刻意提供的方便。拿一個參考去配對時，它會自動往裡面看，而且**裡面拿到的東西也都會變成參考**。所以 `n` 是 `&String`，沒有拿走所有權。這個功能叫做 **match ergonomics**（讓 `match` 更順手的意思）。

`&mut` 也一樣，會拿到 `&mut`：

```rust,editable
fn main() {
    let mut name = Some(String::from("小明"));
    if let Some(n) = &mut name {
        n.push_str("同學"); // n 是 &mut String
    }
    println!("{:?}", name);
}
```

`for` 也一樣。如果 `list` 是 `Vec<(String, i32)>`，`for (name, price) in &list` 拿到的 `name` 和 `price` 都是參考。

### 舊程式裡的 `ref`

以前沒有這個功能，要自己說「這個變數只要借用」：

```rust,editable
fn main() {
    let name = Some(String::from("小明"));

    match name {
        Some(ref n) => println!("嗨，{}", n), // 借用，不拿走
        None => println!("沒有名字"),
    }

    println!("{:?}", name);
}
```

`ref n` 和 `&` 的方向相反：

- pattern 裡的 `&x`：這裡**原本就是**參考，把它拆開。
- pattern 裡的 `ref x`：這裡是一個值，**建立**一個參考指向它。

也有 `ref mut`。現在幾乎都會寫 `match &name`，看得懂 `ref` 就好。

### 只借用一部分

`ref` 還有一個用途：同一個 pattern 裡，有些欄位想拿走，有些只想借用。

```rust,editable
struct User {
    name: String,
    email: String,
}

fn main() {
    let user = User { name: String::from("小明"), email: String::from("a@b.c") };
    let User { name, ref email } = user; // name 拿走，email 借用
    println!("{} {}", name, email);
}
```

這種情況很少見。

## 重點整理

- 對參考做 `match`，裡面的變數也會是參考，不會拿走所有權。
- `match &值` 是現在的習慣寫法。
- `ref x` 是舊寫法，意思是「借用這個部分」。
