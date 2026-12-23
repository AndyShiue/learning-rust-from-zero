# `HashMap<K, V>`

## 本集目標

用名字查資料，而不是用位置。

## 正文

`Vec` 用索引找東西：「第 3 個是什麼？」但很多時候我們想問的是：「小明考幾分？」用 `Vec` 得從頭找到尾，用 `HashMap` 就能直接查：

```rust,editable
use std::collections::HashMap;

fn main() {
    let mut scores = HashMap::new();
    scores.insert("小明", 85);
    scores.insert("小華", 92);

    println!("{:?}", scores.get("小明")); // Some(85)
    println!("{:?}", scores.get("小美")); // None

    scores.insert("小明", 90); // 同樣的 key，會換掉舊的值
    scores.remove("小華");
    println!("{:?}，共 {} 筆", scores, scores.len());
}
```

它存的是一對一對的資料：用來查的叫 **key**，查到的叫 **value**。型別寫成 `HashMap<K, V>`，這裡是 `HashMap<&str, i32>`。

- `insert(key, value)`：放進去。同樣的 key 只會有一份。
- `get(&key)`：查，回傳 `Option<&V>`，因為可能沒有。
- `remove(&key)`：拿掉，回傳 `Option<V>`，也就是剛剛拿掉的值。
- `contains_key(&key)`：有沒有這個 key。
- `keys()`、`values()`：只走訪所有的 key，或只走訪所有的 value。

上面明明說 `get(&key)`，為什麼範例寫 `get("小明")`，沒有加 `&`？因為 `"小明"` 本來就是 `&str`，已經是參考了。就算 key 的型別是 `String`，也一樣用 `&str` 就能查，不用特地做一個 `String`。如果 key 是 `i32`，就要寫 `get(&5)`。

也可以用迭代器收集 `(key, value)`：

```rust,editable
use std::collections::HashMap;

fn main() {
    let scores: HashMap<&str, i32> = [("小明", 85), ("小華", 92)].into_iter().collect();

    for (name, score) in &scores {
        println!("{}：{}", name, score);
    }
}
```

多跑幾次，會發現**順序不固定**。`HashMap` 不保證順序，需要順序的話，請看第 4 集的 `BTreeMap`。

### 有就改，沒有就新增：`entry`

計算每個字出現幾次：第一次看到要放 1，之後要加 1。`entry` 可以一次處理兩種情況：

```rust,editable
use std::collections::HashMap;

fn main() {
    let text = "蘋果 香蕉 蘋果 橘子 蘋果";
    let mut counts = HashMap::new();

    for word in text.split_whitespace() {
        *counts.entry(word).or_insert(0) += 1;
    }
    println!("{:?}", counts);
}
```

（`split_whitespace` 用空白把字串切開。）

`counts.entry(word).or_insert(0)` 的意思是：「找到 `word` 的位置，沒有的話先放 0，然後把裡面的值借給我改。」它回傳 `&mut i32`，所以用 `*` 加 1。這是讀 Rust 程式時常見的一行。

value 是 `Vec` 的時候，可以用來分組：`groups.entry(key).or_default().push(x);`。`or_default` 沒有的話會放預設值，也就是空的 `Vec`。

### 為什麼查得這麼快？

想像圖書館的書架有編號。拿到一本書，用書名算出一個編號，就直接放到那一架；要找的時候，用同樣的方法再算一次，直接走過去，不用從第一架開始找。

這個「算編號」的動作叫 **hash**（雜湊）。不同的書名可能算出同樣的編號，所以走到之後，還要比對是不是真的那一本。因此，key 的型別需要兩種能力：

- `Hash`：能算出編號。
- `Eq`：能比對是不是同一個。

自己的型別可以直接 `derive`：

```rust,editable
use std::collections::HashMap;

#[derive(Debug, PartialEq, Eq, Hash)]
struct Position {
    x: i32,
    y: i32,
}

fn main() {
    let mut map = HashMap::new();
    map.insert(Position { x: 1, y: 2 }, "寶箱");
    println!("{:?}", map.get(&Position { x: 1, y: 2 }));
}
```

`f64` 沒有 `Eq`，所以不能當 key。

### 所有權

`insert` 會拿走 key 和 value 的所有權，跟 `Vec` 的 `push` 一樣。`get` 則只是借給你看。

## 重點整理

- `HashMap<K, V>` 用 key 查 value，不管有多少資料都很快。
- `get` 回傳 `Option<&V>`，`insert` 會覆蓋同樣的 key。
- `*map.entry(key).or_insert(0) += 1` 是計數的慣用寫法。
- key 需要 `Hash` 和 `Eq`，走訪的順序不固定。
