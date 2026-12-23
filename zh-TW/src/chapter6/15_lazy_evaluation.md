# 惰性求值

## 本集目標

了解迭代器什麼時候才真的動手。

## 正文

```rust,editable
fn main() {
    let nums = vec![1, 2, 3];
    let it = nums.iter().map(|x| {
        println!("處理 {}", x);
        x * 2
    });
    println!("map 寫完了");

    let result: Vec<i32> = it.collect();
    println!("{:?}", result);
}
```

執行看看，「map 寫完了」會**先**出現，之後才開始處理。

`map` 只是把「之後要乘以 2」記下來，並沒有動手。直到有人來要結果，它才開始工作。這叫**惰性求值**（lazy evaluation）。

所以方法分成兩種：

- **只是記下來**：`map`、`filter`、`take`、`zip`……回傳另一個迭代器。
- **真的動手**：`collect`、`sum`、`count`、`for`……會一直呼叫 `next`。

如果只寫 `nums.iter().map(...);`，什麼事都不會發生，編譯器也會警告你忘了使用它。

### 一次只處理一個

```rust,editable
fn main() {
    let found: Vec<i32> = (1..=6)
        .filter(|x| {
            println!("檢查 {}", x);
            x % 2 == 0
        })
        .map(|x| {
            println!("  放大 {}", x);
            x * 10
        })
        .take(2)
        .collect();
    println!("{:?}", found); // [20, 40]
}
```

看輸出的順序：不是先檢查完全部 6 個，再一起放大，而是**一個一個走完整條路**。而且拿到兩個之後就停了，5 和 6 根本沒有被檢查。

想像 `collect` 站在最後面，向前面要一個；`take` 向 `map` 要，`map` 向 `filter` 要，`filter` 向 `1..=6` 要。東西是被**拉**過來的，沒有人要就不會有人做。

因此中間不需要暫時存放的 `Vec`，不管串了幾個方法，都只走一趟。

### 背後的樣子

每個方法都把前一個迭代器包在裡面，像一層一層的娃娃。`Map` 大概是這樣：

```rust,editable
struct MyMap<I, F> {
    inner: I, // 裡面那一層
    f: F,     // 要做的加工
}

impl<I, F, B> Iterator for MyMap<I, F>
where
    I: Iterator,
    F: FnMut(I::Item) -> B,
{
    type Item = B;

    fn next(&mut self) -> Option<B> {
        let x = self.inner.next()?; // 向裡面要一個，沒有就結束
        Some((self.f)(x))           // 加工之後交出去
    }
}

fn main() {
    let doubled = MyMap { inner: 1..=3, f: |x| x * 2 };
    println!("{:?}", doubled.collect::<Vec<_>>()); // [2, 4, 6]
}
```

`I::Item` 是「迭代器 `I` 的 `Item`」。`f` 是欄位，不是方法，所以要加上括號，寫成 `(self.f)(x)`，表示先取出欄位，再呼叫它。

泛型、`trait` bound、associated type、閉包、`?`，全部都是學過的東西。標準庫的迭代器並沒有用到什麼祕密武器。

### 無限的迭代器

既然要一個才做一個，迭代器就可以沒有盡頭：

```rust,editable
fn main() {
    let v: Vec<i32> = (1..).filter(|n| n % 7 == 0).take(3).collect();
    println!("{:?}", v); // [7, 14, 21]
}
```

`1..` 會一直數下去，但 `take(3)` 只要三個，所以沒有問題。忘了 `take` 就直接 `collect`，程式便永遠不會結束。

### 會不會比 `for` 慢？

不會。編譯器會把這些層層包裝展開，最後通常和自己寫的迴圈一樣快。所以用哪一種，看哪個好讀就好。

## 重點整理

- `map`、`filter` 等方法只是記下要做的事，`collect`、`sum`、`for` 才會真的執行。
- 每次處理一個元素，走完整條路才換下一個，不需要中間的集合。
- 因此可以有無限的迭代器，搭配 `take` 使用。

恭喜你完成了第 6 章！🎉 現在你看到一長串的方法，應該能像讀句子一樣由上往下讀了。閉包和迭代器用到了所有權、泛型、`trait` 和生命週期，能看懂它們，代表前面的基礎很穩。下一章換個輕鬆的主題：程式越來越大時，該怎麼整理。
