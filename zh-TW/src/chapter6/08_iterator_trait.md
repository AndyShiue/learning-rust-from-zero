# `Iterator` `trait`

## 本集目標

了解迭代器是什麼，並自己做一個。

## 正文

**迭代器**是一個「可以一直要下一個」的東西。它的規格只有這樣：

```rust,ignore
trait Iterator {
    type Item; // 每次給什麼型別
    fn next(&mut self) -> Option<Self::Item>;
    // 還有幾十個附送的方法
}
```

每次呼叫 `next`，得到 `Some(下一個)`；沒有了，就得到 `None`。

```rust,editable
fn main() {
    let v = vec![10, 20];
    let mut it = v.iter();

    println!("{:?}", it.next()); // Some(10)
    println!("{:?}", it.next()); // Some(20)
    println!("{:?}", it.next()); // None
}
```

`it` 要記得現在走到哪裡，所以必須是 `mut`。可以把它想成書籤：`v` 是書，`it` 是夾在某一頁的書籤。

### 自己做一個

```rust,editable
struct Countdown {
    n: i32,
}

impl Iterator for Countdown {
    type Item = i32;

    fn next(&mut self) -> Option<Self::Item> {
        if self.n == 0 {
            return None;
        }
        let current = self.n;
        self.n -= 1;
        Some(current)
    }
}

fn main() {
    for i in (Countdown { n: 3 }) {
        println!("{}", i);
    }

    let total: i32 = Countdown { n: 4 }.sum();
    println!("{}", total); // 10
}
```

我們只寫了 `next`，就可以用 `for` 走訪，還多了 `sum` 等等一大堆方法。這就是第 5 章第 12 集說的預設實作：只要會「給下一個」，加總、計數、篩選都能用它做出來。接下來幾集就會介紹這些方法。

（`for` 那一行的 `Countdown { n: 3 }` 要用小括號包起來，不然編譯器看到 `{`，會以為迴圈的內容從那裡開始。）

注意，沒有任何一個 `Vec` 出現。這三個數字是要一個才算一個，從來沒有全部存在記憶體裡。

### 現成的迭代器

- `1..5`、`1..=5`：範圍本身就是迭代器。
- `std::iter::repeat(x)`：一直給 `x`，永遠不停。
- `std::iter::from_fn(閉包)`：每次呼叫閉包來決定下一個，不必定義 `struct`。

```rust,editable
fn main() {
    let mut n = 1;
    let powers = std::iter::from_fn(|| {
        n *= 2;
        if n > 100 { None } else { Some(n) }
    });
    for p in powers {
        println!("{}", p); // 2 4 8 16 32 64
    }
}
```

## 重點整理

- 迭代器用 `next()` 一次給一個，沒有了就給 `None`。
- 實作 `Iterator` 只需要 `type Item` 和 `next`，其他方法都是附送的。
- 迭代器會記住目前的位置，呼叫 `next` 需要 `&mut`。
