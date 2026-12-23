# `let` 解構 tuple

## 本集目標

在 `let` 裡直接把 tuple 拆開。

## 正文

pattern 不是只有 `match` 能用。從這一集開始，來看看其他能放 pattern 的地方。

```rust,editable
fn min_max(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let (min, max) = min_max(7, 3);
    println!("小的是 {}，大的是 {}", min, max);
}
```

`let (min, max) = ...` 直接把回傳的 tuple 拆成兩個變數，比 `result.0`、`result.1` 清楚多了。

`let` 的左邊其實一直都是 pattern，平常寫的 `let x = 5;` 只是最單純的那種：一個什麼都接受的變數名字。

### `_` 和 `..` 也能用

```rust,editable
fn main() {
    let (_, second, _) = (1, 2, 3);
    let (first, ..) = (10, 20, 30, 40);
    println!("{} {}", second, first); // 2 10
}
```

### `mut` 是加在變數上的

```rust,editable
fn main() {
    let (mut a, b) = (1, 2);
    a += 10;
    println!("{} {}", a, b); // 11 2
}
```

`a` 可以改，`b` 不行，各管各的。`mut` 說的是「這個**變數**可以換值」，和值的型別無關。所以只要是建立變數的地方，都可以加 `mut`，包括 `match` 的分支、`for` 和函數參數：

```rust,editable
fn countdown(mut n: i32) {
    while n > 0 {
        println!("{}", n);
        n -= 1;
    }
}

fn main() {
    countdown(3);
}
```

## 重點整理

- `let` 的左邊是 pattern，可以直接拆開 tuple。
- `_`、`..` 都能使用。
- `mut` 修飾的是變數，每個變數各自決定；函數參數也可以加。
