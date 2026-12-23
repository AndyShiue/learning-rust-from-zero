# `for` 迴圈的真面目

## 本集目標

了解 `for` 背後做了什麼。

## 正文

```rust,editable
fn main() {
    let v = vec![10, 20, 30];

    for x in v {
        println!("{}", x);
    }
}
```

編譯器會把它看成大概這樣：

```rust,editable
fn main() {
    let v = vec![10, 20, 30];

    let mut it = v.into_iter();
    while let Some(x) = it.next() {
        println!("{}", x);
    }
}
```

也就是先取得迭代器，再用 `while let` 一直要下一個，直到 `None`。每一個零件都學過了。

### `IntoIterator`

`into_iter` 來自另一個 `trait`，意思是「可以變成迭代器」：

```rust,ignore
trait IntoIterator {
    type Item;
    type IntoIter: Iterator<Item = Self::Item>; // 會變成哪一種迭代器
    fn into_iter(self) -> Self::IntoIter;
}
```

`for` 的 `in` 後面，可以放任何有 `IntoIterator` 的東西。`Vec` 本身不是迭代器，它沒有「目前走到哪裡」，但它可以**變成**迭代器。

迭代器自己也有 `IntoIterator`，做法是直接交出自己，所以 `for x in v.iter()` 也可以。

### 為什麼 `for` 會用掉 `Vec`？

看 `into_iter(self)` 的簽名就知道了：它拿的是 `self`，不是 `&self`。這就是第 4 章第 14 集裡 `for name in names` 之後不能再用 `names` 的原因。那 `for name in &names` 為什麼可以？下一集揭曉。

## 重點整理

- `for x in v` 等於先呼叫 `v.into_iter()`，再用 `while let Some(x) = it.next()`。
- 有 `IntoIterator` 的東西才能放在 `in` 後面。
- `into_iter` 拿的是 `self`，所以會用掉原本的值。
