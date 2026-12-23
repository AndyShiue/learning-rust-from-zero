# 收集

## 本集目標

把迭代器的結果裝進集合裡。

## 正文

迭代器一次給一個，但有時候需要全部存起來。`collect` 會把剩下的元素都收進一個集合：

```rust,editable
fn main() {
    let v: Vec<i32> = (1..=5).collect();
    println!("{:?}", v); // [1, 2, 3, 4, 5]
}
```

`collect` 可以產生很多種集合，所以**一定要告訴它你要什麼**。有兩種方式：

```rust,editable
fn main() {
    let a: Vec<i32> = (1..4).collect();
    let b = (1..4).collect::<Vec<_>>();
    println!("{:?} {:?}", a, b);
}
```

`Vec<_>` 是第 5 章第 5 集學過的：我要 `Vec`，裡面是什麼你自己看。這就是它最常出現的地方。

### 收成字串

```rust,editable
fn main() {
    let word: String = vec!['R', 'u', 's', 't'].into_iter().collect();
    println!("{}", word);

    let sentence: String = vec!["今天", "天氣", "很好"].into_iter().collect();
    println!("{}", sentence);
}
```

元素是 `char` 或 `&str` 時，可以收成 `String`。

### 收成 `Result`

這是很多人不知道、但非常實用的用法。把一串「可能失敗的結果」收成「全部成功，或第一個錯誤」：

```rust,editable
fn main() {
    let good: Result<Vec<i32>, _> = ["1", "2", "3"].iter().map(|s| s.parse::<i32>()).collect();
    println!("{:?}", good); // Ok([1, 2, 3])

    let bad: Result<Vec<i32>, _> = ["1", "二", "3"].iter().map(|s| s.parse::<i32>()).collect();
    println!("{:?}", bad.is_err()); // true
}
```

（`map` 會把每個元素加工成別的東西，第 14 集會仔細介紹。）

原本是一串 `Result`，收完變成一個 `Result`，後面接 `?` 就很方便。

### 只要最後一個

`last()` 會走到底，給你最後一個元素，型別是 `Option`，因為可能一個都沒有。

## 重點整理

- `collect()` 把迭代器收進集合，必須說明目標的型別。
- 常見寫法是 `collect::<Vec<_>>()`。
- 可以收成 `Vec`、`String`，也能把一串 `Result` 收成一個 `Result`。
