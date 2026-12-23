# 聚合

## 本集目標

把整串資料變成一個值。

## 正文

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];

    let total: i32 = scores.iter().sum();
    println!("總和 {}", total);
    println!("個數 {}", scores.iter().count());
    println!("最高 {:?}", scores.iter().max()); // Some(92)
    println!("最低 {:?}", scores.iter().min()); // Some(78)

    let factorial: i32 = (1..=5).product();
    println!("5! = {}", factorial); // 120
}
```

- `sum` 和 `product` 需要標註結果的型別。
- `max` 和 `min` 回傳 `Option`，因為空的時候沒有最大值。它們需要元素有 `Ord`，所以不能直接用在 `f64` 上。

還有三個用條件判斷的：

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];
    println!("{}", scores.iter().any(|s| *s > 90));     // true：有任何一個符合嗎
    println!("{}", scores.iter().all(|s| *s > 80));     // false：全部都符合嗎
    println!("{:?}", scores.iter().find(|s| **s < 80)); // Some(78)：第一個符合的
}
```

它們一知道答案就會停下來，不會走完全部。

（`iter()` 給的是參考，所以用 `*s` 取得數字。`find` 又只把它借給閉包看，多了一層參考，所以要寫兩個 `*`。）

### `fold`：自己決定怎麼累積

上面的方法有一個共通點：拿著一個「目前的結果」，每遇到一個元素就更新一次。`fold` 把這件事交給你：

```rust,editable
fn main() {
    let sum = (1..=4).fold(0, |acc, x| acc + x);
    println!("{}", sum); // 10

    let text = ["茶", "咖啡", "果汁"]
        .iter()
        .fold(String::from("菜單："), |acc, item| acc + item + " ");
    println!("{}", text);
}
```

`fold(起始值, |目前結果, 元素| 新的結果)`。第一個例子的過程是 0 → 1 → 3 → 6 → 10。

`acc` 是 accumulator（累積值）的縮寫，是大家慣用的名字。（第二個例子裡，`String` 可以用 `+` 接上 `&str`。）

`reduce` 很像，但拿第一個元素當起始值。因為可能沒有第一個，所以回傳 `Option`：

```rust,editable
fn main() {
    let drinks = vec!["茶", "珍珠奶茶", "咖啡"];
    let longest = drinks.into_iter().reduce(|a, b| if b.len() > a.len() { b } else { a });
    println!("{:?}", longest); // Some("珍珠奶茶")
}
```

`a` 是目前最長的，`b` 是下一個。每次留下比較長的，走到最後，剩下的就是最長的那一個。

有現成的方法就用現成的，`sum()` 一看就懂，`fold` 還得想一下。

## 重點整理

- `sum`、`product`、`count`、`max`、`min` 是常見的聚合。
- `any`、`all`、`find` 用條件判斷，知道答案就停。
- `fold(起始值, |累積, 元素| ...)` 可以做出任何聚合；`reduce` 拿第一個元素當起始值。
- 可能沒有答案的方法會回傳 `Option`。
