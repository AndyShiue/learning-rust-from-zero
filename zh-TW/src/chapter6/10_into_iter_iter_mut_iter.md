# `into_iter` / `iter_mut` / `iter`

## 本集目標

選擇走訪的時候要借用還是拿走。

## 正文

走訪 `Vec` 有三種方式，對應所有權的三種傳遞方式：

| 方法 | `for` 的寫法 | 每次得到 | 之後 `v` 還在嗎 |
|---|---|---|---|
| `v.iter()` | `for x in &v` | `&T`，借來看 | 還在 |
| `v.iter_mut()` | `for x in &mut v` | `&mut T`，借來改 | 還在 |
| `v.into_iter()` | `for x in v` | `T`，拿走 | 用掉了 |

```rust,editable
fn main() {
    let mut names = vec![String::from("小明"), String::from("小華")];

    for name in &names {
        println!("看到{}", name);
    }

    for name in &mut names {
        name.push_str("同學"); // 直接改到裡面的內容
    }
    println!("{:?}", names);

    let mut last = String::new();
    for name in names {
        last = name; // 可以拿走
    }
    println!("{}", last);
}
```

數字也可以修改，記得加 `*`：

```rust,editable
fn main() {
    let mut scores = vec![50, 60];
    for s in &mut scores {
        *s += 10;
    }
    println!("{:?}", scores); // [60, 70]
}
```

### 怎麼選？

和選 `&self`、`&mut self`、`self` 一樣：先考慮 `iter`，要改用 `iter_mut`，需要擁有元素而且不再需要原本的集合時，用 `into_iter`。

### 同一個 `for`，為什麼有三種結果？

`for` 一律呼叫 `into_iter`，差別在於是**誰**的 `into_iter`。`Vec<T>`、`&Vec<T>`、`&mut Vec<T>` 是三種不同的型別，標準庫替它們各寫了一份 `IntoIterator`：

- `Vec<T>` 的會給 `T`。
- `&Vec<T>` 的會給 `&T`，等於 `iter()`。
- `&mut Vec<T>` 的會給 `&mut T`，等於 `iter_mut()`。

沒有特殊規則，只是 `trait` 對不同型別有不同的實作。

## 重點整理

- `iter` 借來看，`iter_mut` 借來改，`into_iter` 拿走。
- `for x in &v`、`&mut v`、`v` 分別對應這三種。
- 只需要讀的時候用 `iter`。
