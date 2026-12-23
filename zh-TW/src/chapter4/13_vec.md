# `Vec` 基礎

## 本集目標

使用長度可以改變的陣列。

## 正文

陣列的長度在編譯時期就固定了。不知道會有幾個值的時候，用 `Vec`：

```rust,editable
fn main() {
    let mut scores = Vec::new();
    scores.push(85);
    scores.push(92);
    scores.push(78);

    println!("{:?}", scores);
    println!("第一個是 {}，總共 {} 個", scores[0], scores.len());
}
```

- `Vec::new()`：建立空的 `Vec`。
- `push(值)`：在最後面加一個。
- `len()`：現在有幾個。`is_empty()` 則是問「是不是空的」，`String` 也有這兩個方法。
- `scores[0]`：和陣列一樣用索引取值，超出範圍一樣會 panic。

一開始就有值的話，用 `vec!` 比較快：

```rust,editable
fn main() {
    let scores = vec![85, 92, 78];
    let zeros = vec![0; 5]; // 5 個 0
    println!("{:?} {:?}", scores, zeros);
}
```

### 型別怎麼寫？

裝著 `i32` 的 `Vec`，型別是 `Vec<i32>`；裝著 `String` 的是 `Vec<String>`。角括號裡寫的是「裝什麼」。這種寫法叫做泛型，第 5 章會從頭介紹，現在先會讀就好。

一個 `Vec` 只能裝同一種型別。`Vec::new()` 的時候還不知道要裝什麼，Rust 會從後面第一次 `push` 的值推斷出來。

### 和 `String` 是同一種東西

```ignore
scores
|-- 位置 ---> heap 上的 85、92、78，還有一格空位
|-- 長度：3
+-- 容量：4
```

`Vec` 也是把內容放在 heap 上，裝不下時換更大的地方。`String` 其實就是專門裝文字的 `Vec`，所以它有的特性，`Vec` 幾乎都有：會 move、可以 `clone`、變長時可能搬家。

### 從輸入累積資料

長度可變的好處，在這種程式裡最明顯：

```rust,no_run
fn main() {
    let mut scores = Vec::new();

    loop {
        println!("輸入分數，-1 結束：");
        let mut input = String::new();
        std::io::stdin().read_line(&mut input).expect("讀取失敗");
        let score = input.trim().parse::<i32>().expect("不是數字");

        if score == -1 {
            break;
        }
        scores.push(score);
    }

    println!("你輸入了 {} 個分數：{:?}", scores.len(), scores);
}
```

現在再看 `read_line(&mut input)`，應該完全看得懂了：把 `input` 用可變參考借給 `read_line`，讓它把讀到的字串加進去。

## 重點整理

- `Vec` 是長度可變的陣列，內容放在 heap 上。
- 用 `Vec::new()` 或 `vec![...]` 建立，`push` 加入，`len` 取得個數。
- 型別寫成 `Vec<i32>`，角括號裡是裝的東西。
- `Vec` 和 `String` 的運作方式幾乎一樣。
