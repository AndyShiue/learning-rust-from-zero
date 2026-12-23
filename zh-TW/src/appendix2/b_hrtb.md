# HRTB

## 本集目標

看懂 `for<'a>` 這種寫法。

> 本集補充第 5 章的生命週期和第 6 章的閉包。

## 正文

你可能會在文件裡看到這樣的條件：

```rust,ignore
F: for<'a> Fn(&'a str) -> &'a str
```

`for<'a>` 讀成「**對於任何一個 `'a`**」。整句的意思是：不管你給 `F` 一個活多久的 `&str`，它都能處理，而且回傳的東西和你給的活得一樣久。

這叫做 **HRTB**（higher-ranked trait bound）。名字很可怕，但你其實早就在用了。

### 平常被省略了

函數可以省略生命週期，`Fn` 也可以。這兩行完全一樣：

```rust,ignore
F: Fn(&str) -> &str
F: for<'a> Fn(&'a str) -> &'a str
```

`FnMut` 和 `FnOnce` 也是。所以平常只要寫第一種就好。

### 為什麼不能用普通的生命週期？

```rust,compile_fail
struct Report {
    count: usize,
}

fn with_report<'a, F>(inspect: F)
where
    F: Fn(&'a Report),
{
    let report = Report { count: 3 };
    inspect(&report); // 錯誤
}

fn main() {}
```

問題在於 **`'a` 是誰決定的**。寫在函數名稱後面的 `<'a>`，由**呼叫 `with_report` 的人**決定，它一定比整個函數還要長。但 `report` 是函數裡面才建立的，活不了那麼久。

我們需要的是：每次呼叫 `inspect` 的時候，才由 `with_report` 自己決定 `'a`。這就是 `for<'a>` 的意思：

```rust,editable
struct Report {
    count: usize,
}

fn with_report<F>(inspect: F)
where
    F: for<'a> Fn(&'a Report), // 也可以寫成 Fn(&Report)
{
    let report = Report { count: 3 };
    inspect(&report);
}

fn main() {
    with_report(|report| println!("共有 {} 筆", report.count));
}
```

比較一下：

- `fn f<'a, F: Fn(&'a T)>`：`F` 只需要處理**某一個** `'a`，由外面的人選。
- `fn f<F: for<'a> Fn(&'a T)>`：`F` 必須能處理**任何** `'a`，由函數裡面選。

### 同一個閉包，用在不同的生命週期

```rust,editable
fn pick_both<'x, 'y, F>(x: &'x [i32], y: &'y [i32], pick: F) -> (&'x i32, &'y i32)
where
    F: Fn(&[i32]) -> &i32,
{
    (pick(x), pick(y))
}

fn first(items: &[i32]) -> &i32 {
    &items[0]
}

fn main() {
    let x = [1, 2, 3];
    let y = [4, 5, 6];
    println!("{:?}", pick_both(&x, &y, first));
}
```

`pick` 第一次處理 `'x`，第二次處理 `'y`，兩個結果的生命週期也分別跟著自己的輸入。如果條件寫成 `F: Fn(&'x [i32]) -> &'x i32`，第二次呼叫就不行了。

所以看到需要傳入函數或閉包的程式時，可以問自己：「交給它的參考，活多久是由誰決定的？」如果是在函數裡面決定，就需要 `for<'a>`，不管有沒有被省略。

## 重點整理

- `for<'a>` 表示「對於任何一個 `'a` 都要成立」。
- `Fn(&T)` 就是 `for<'a> Fn(&'a T)` 的省略寫法。
- 函數要把自己建立的東西，借給傳進來的閉包使用時，就需要它。
