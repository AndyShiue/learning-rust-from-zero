# 陣列走訪

## 本集目標

用 `for` 依序處理陣列裡的每個值。

## 正文

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    let mut total = 0;

    for score in scores {
        println!("{} 分", score);
        total += score;
    }

    println!("總分：{}", total); // 335
}
```

第 1 章第 25 集的 `for i in 0..5` 讓 `i` 走過一段數字；這裡的 `for score in scores` 讓 `score` 走過陣列的每個值。寫法相同，只是 `in` 後面換成了陣列。

這種從頭到尾一個一個拿出來的動作叫做**走訪**（iterate）。

### 找出最大的

走訪加上一個「目前為止的答案」，可以做很多事：

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    let mut best = scores[0];

    for score in scores {
        if score > best {
            best = score;
        }
    }

    println!("最高分：{}", best); // 95
}
```

先假設第一個最大，再一個一個比，遇到更大的就換掉。走完一遍，留下來的就是最大的。累加總分也是一樣的形狀，只是更新答案的方法不同。

### 需要索引的時候

```rust,editable
fn main() {
    let scores = [80, 95, 72, 88];
    for i in 0..4 {
        println!("第 {} 位：{} 分", i + 1, scores[i]);
    }
}
```

`0..4` 剛好是四個值的索引，這就是範圍不包含結尾的方便之處。

不需要索引時，直接走訪陣列比較好：不用自己數長度，也不會數錯而超出範圍。如果索引和值都想要，第 6 章第 13 集會介紹更方便的 `enumerate`。

## 重點整理

- `for x in 陣列` 會依序拿出每個值。
- 用一個迴圈外的變數記住「目前為止的答案」，可以加總、找最大值。
- 需要索引時才用 `for i in 0..長度`。
