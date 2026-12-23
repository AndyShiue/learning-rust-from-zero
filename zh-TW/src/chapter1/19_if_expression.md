# `if` 當表達式

## 本集目標

讓 `if` 直接算出一個值。

## 正文

我們想依照條件，讓 `price` 有不同的值。用學過的寫法會是這樣：

```rust,editable
fn main() {
    let is_student = true;
    let price;

    if is_student {
        price = 80;
    } else {
        price = 100;
    }

    println!("{}", price);
}
```

可以更直接一點：

```rust,editable
fn main() {
    let is_student = true;
    let price = if is_student { 80 } else { 100 };
    println!("{}", price);
}
```

整個 `if ... else ...` 會變成一個值：條件成立是 80，不成立是 100，再交給 `price`。

會產生值的程式碼叫做**表達式**（expression）。`5`、`2 + 3`、`x > 0` 都是表達式，在 Rust 裡，`if` 也是。

### 值的後面不加分號

`80` 和 `100` 後面沒有分號。大括號最後面的東西如果**沒有分號**，它就是這個大括號的值。加上分號，意思會變成「算完就丟掉」，外面就拿不到了。

這個規則整個 Rust 都通用，第 2 章第 8 集寫函數時還會再用到。

### 兩邊的型別要一樣

```rust,compile_fail
fn main() {
    let is_student = true;
    let price = if is_student { 80 } else { "全票" }; // 錯誤：型別不同
}
```

`price` 只能有一種型別，不能有時候是整數、有時候是字串。

同樣的道理，拿 `if` 當值來用時通常要有 `else`，否則條件不成立時就沒有值可以給了。

## 重點整理

- `if ... else ...` 是**表達式**，可以直接放在 `let x =` 的右邊。
- 大括號最後沒有分號的東西，就是它的值。
- 兩邊的型別必須相同。
