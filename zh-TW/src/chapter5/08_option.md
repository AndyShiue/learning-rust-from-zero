# `Option<T>`

## 本集目標

用標準庫的 `Option` 表示「可能沒有」。

## 正文

還記得自己寫的 `Maybe<T>` 嗎？標準庫裡有一個一模一樣的：

```rust,ignore
enum Option<T> {
    Some(T), // 有
    None,    // 沒有
}
```

因為太常用，`Option`、`Some`、`None` 不用寫完整名稱就能使用：

```rust,editable
fn price_of(item: &str) -> Option<i32> {
    match item {
        "茶" => Some(30),
        "咖啡" => Some(60),
        _ => None,
    }
}

fn main() {
    for item in ["茶", "果汁"] {
        match price_of(item) {
            Some(price) => println!("{}：{} 元", item, price),
            None => println!("{}：沒有賣", item),
        }
    }
}
```

### 它解決了什麼問題？

很多語言用一個叫 **null** 的特殊值表示「沒有東西」，而且**任何變數**都可能是 null。寫程式的人只要有一次忘記檢查，程式就會在執行時期當掉。發明 null 的人後來說，這是他造成的「十億美元的錯誤」。

Rust 沒有 null。一個 `i32` 就**一定**有數字；可能沒有的，型別會寫成 `Option<i32>`。這兩種型別不同，所以不能混用：

```rust,compile_fail
fn main() {
    let price: Option<i32> = Some(30);
    let total = price + 10; // 錯誤：Option<i32> 不是 i32
    println!("{}", total);
}
```

想用裡面的數字，就得先面對「如果沒有呢？」這個問題。忘記處理，不是等到執行時期才當掉，而是根本編譯不過。

讀程式的人也受益：看到 `-> i32` 就知道一定有結果，看到 `-> Option<i32>` 就知道可能沒有。

### 會不會多佔空間？

參考一定指向某個東西，不可能是「位置 0」。Rust 就用這個不可能出現的值來代表 `None`，所以 `Option<&T>` 和 `&T` 一樣大，完全不用付出代價。這種技巧叫做 **niche optimization**，有興趣知道就好。

## 重點整理

- `Option<T>` 是 `Some(T)` 或 `None`，表示可能沒有值。
- Rust 沒有 null；不是 `Option` 的型別就一定有值。
- 要使用裡面的值，必須先處理 `None` 的情況。
