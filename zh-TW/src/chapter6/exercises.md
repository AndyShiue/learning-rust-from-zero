# 第 6 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 哪一種閉包？

想想看 · 讀完第 4 集

下面四個閉包，各是 `Fn`、`FnMut` 還是 `FnOnce`？

```rust,ignore
let limit = 60;
let mut names = Vec::new();
let letter = String::from("情書");

let a = |score: i32| score >= limit;
let mut b = |name: &str| names.push(String::from(name));
let c = || letter;
let d = |x: i32| x * 2;
```

<details>
<summary>提示</summary>

看內容對捕捉到的變數做了什麼：只讀、修改，還是搬走？

</details>

<details>
<summary>解答</summary>

- `a` 是 `Fn`：只讀 `limit`。
- `b` 是 `FnMut`：會修改 `names`。
- `c` 是 `FnOnce`：把 `letter` 交出去了，第二次就沒有東西可以給。
- `d` 是 `Fn`：根本沒有捕捉任何東西，它還能當成函數指標用。

</details>

## 2. 做 n 次

寫寫看 · 讀完第 5 集

寫一個函數 `apply_n`，把一個動作連續做 `n` 次。例如從 1 開始，「乘以 2」做 10 次，會得到 1024。

動作的參數應該寫 `impl Fn`、`impl FnMut` 還是 `impl FnOnce`？

<details>
<summary>提示</summary>

要呼叫很多次，所以有一種可以先排除。

</details>

<details>
<summary>解答</summary>

```rust
fn apply_n(n: i32, mut f: impl FnMut(i32) -> i32, start: i32) -> i32 {
    let mut x = start;
    for _ in 0..n {
        x = f(x);
    }
    x
}

fn main() {
    println!("{}", apply_n(10, |x| x * 2, 1)); // 1024

    let mut steps = 0;
    let result = apply_n(3, |x| {
        steps += 1;
        x + 5
    }, 0);
    println!("{} {}", result, steps); // 15 3
}
```

`FnOnce` 只保證能呼叫一次，不夠用。`FnMut` 和 `Fn` 都能完成工作，選 `FnMut`，呼叫的人就能傳進會修改東西的閉包，像上面的 `steps`。

</details>

## 3. 借來的名字

修修看 · 讀完第 6 集

```rust,editable,compile_fail
fn greeter(name: String) -> impl Fn() {
    || println!("你好，{}", name)
}

fn main() {
    let hi = greeter(String::from("小明"));
    hi();
    hi();
}
```

只加一個關鍵字，讓它通過。加了之後，為什麼還能呼叫兩次？

<details>
<summary>提示</summary>

`greeter` 結束之後，`name` 去哪裡了？

</details>

<details>
<summary>解答</summary>

```rust
fn greeter(name: String) -> impl Fn() {
    move || println!("你好，{}", name)
}

fn main() {
    let hi = greeter(String::from("小明"));
    hi();
    hi();
}
```

沒有 `move` 的時候，閉包只是借用 `name`，但 `name` 在 `greeter` 結束時就清理掉了。加上 `move`，`name` 就搬進閉包裡，跟著它一起離開。

`move` 決定的是變數怎麼**進來**。閉包的內容只是讀取 `name`，沒有交出去，所以還是 `Fn`，想呼叫幾次都可以。

</details>

## 4. 層層相連的 `match`

改改看 · 讀完第 7 集

用 `Option` 的方法改寫 `price_with_tax`，讓它不需要 `match`：

```rust,editable
fn find_price(name: &str) -> Option<i32> {
    match name {
        "茶" => Some(30),
        "咖啡" => Some(60),
        _ => None,
    }
}

fn price_with_tax(name: Option<&str>) -> i32 {
    match name {
        Some(n) => match find_price(n) {
            Some(p) => p * 105 / 100,
            None => 0,
        },
        None => 0,
    }
}

fn main() {
    println!("{}", price_with_tax(Some("咖啡"))); // 63
    println!("{}", price_with_tax(Some("果汁"))); // 0
    println!("{}", price_with_tax(None)); // 0
}
```

<details>
<summary>提示</summary>

有名字的話，再試一件**可能失敗**的事：`and_then`。有價格的話，加工一下：`map`。都沒有的話，給預設值。

</details>

<details>
<summary>解答</summary>

```rust
fn find_price(name: &str) -> Option<i32> {
    match name {
        "茶" => Some(30),
        "咖啡" => Some(60),
        _ => None,
    }
}

fn price_with_tax(name: Option<&str>) -> i32 {
    name.and_then(find_price)
        .map(|p| p * 105 / 100)
        .unwrap_or(0)
}

fn main() {
    println!("{}", price_with_tax(Some("咖啡"))); // 63
    println!("{}", price_with_tax(Some("果汁"))); // 0
    println!("{}", price_with_tax(None)); // 0
}
```

原本有兩個地方要寫 `None => 0`，現在只有一個。

</details>

## 5. 費波那契數列

寫寫看 · 讀完第 13 集

有一串數字，每一個都是前兩個相加：0、1、1、2、3、5、8……做一個 `Fibonacci` 迭代器，然後印出前 10 個。

它要在什麼時候回傳 `None`？

<details>
<summary>提示</summary>

`struct` 裡要記住兩個數字。只想要前 10 個，用 `take`。

</details>

<details>
<summary>解答</summary>

```rust
struct Fibonacci {
    current: u64,
    next: u64,
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<Self::Item> {
        let result = self.current;
        self.current = self.next;
        self.next += result;
        Some(result)
    }
}

fn main() {
    let fib = Fibonacci { current: 0, next: 1 };
    for n in fib.take(10) {
        println!("{}", n); // 0 1 1 2 3 5 8 13 21 34
    }
}
```

永遠不回傳 `None`。這串數字沒有盡頭，要拿幾個是使用的人決定的。（不過數字越來越大，拿到第 94 個左右，`u64` 就裝不下了。）

欄位 `next` 和方法 `next` 同名沒有關係，一個後面有括號，一個沒有。

</details>

## 6. 從迴圈到方法

改改看 · 讀完第 14 集

用迭代器的方法改寫 `cheap_items`，不要用 `for` 和 `push`：

```rust,editable
struct Item {
    name: String,
    price: i32,
}

fn cheap_items(items: &[Item], budget: i32) -> Vec<String> {
    let mut result = Vec::new();
    for item in items {
        if item.price <= budget {
            result.push(format!("{} {} 元", item.name, item.price));
        }
    }
    result
}

fn main() {
    let items = vec![
        Item { name: String::from("茶"), price: 30 },
        Item { name: String::from("蛋糕"), price: 120 },
        Item { name: String::from("餅乾"), price: 45 },
    ];
    println!("{:?}", cheap_items(&items, 50));
}
```

<details>
<summary>提示</summary>

`if` 對應 `filter`，`push` 裡的加工對應 `map`，最後 `collect`。

</details>

<details>
<summary>解答</summary>

```rust
struct Item {
    name: String,
    price: i32,
}

fn cheap_items(items: &[Item], budget: i32) -> Vec<String> {
    items
        .iter()
        .filter(|item| item.price <= budget)
        .map(|item| format!("{} {} 元", item.name, item.price))
        .collect()
}

fn main() {
    let items = vec![
        Item { name: String::from("茶"), price: 30 },
        Item { name: String::from("蛋糕"), price: 120 },
        Item { name: String::from("餅乾"), price: 45 },
    ];
    println!("{:?}", cheap_items(&items, 50));
}
```

兩種寫法都很好。方法的版本一眼就能看出「過濾、加工、收集」；如果每一步要做的事很多，`for` 可能更清楚。

</details>

## 7. 一句話說完

讀讀看 · 讀完第 14 集

```rust,editable
fn main() {
    let hours = [8, 0, 6, 9, 0, 4];

    let busy: Vec<String> = hours
        .iter()
        .enumerate()
        .filter(|(_, h)| **h > 5)
        .map(|(day, h)| format!("第{}天{}小時", day + 1, h))
        .collect();
    println!("{:?}", busy);

    let longest_break = hours.iter().skip_while(|h| **h > 0).count();
    println!("{}", longest_break);
}
```

（`skip_while` 會一直跳過，直到條件第一次不成立。之後的全部留下，不再檢查。）

會印出什麼？`longest_break` 這個名字取得對嗎？

<details>
<summary>提示</summary>

第一段：加上編號，留下超過 5 小時的，變成字串。第二段：跳過開頭的 8，然後就不跳了。

</details>

<details>
<summary>解答</summary>

```text
["第1天8小時", "第3天6小時", "第4天9小時"]
5
```

第二段算的是「從第一個 0 開始，到最後一共有幾天」，也就是 `[0, 6, 9, 0, 4]` 的長度，和「最長的休息」一點關係也沒有。

讀程式的時候，名字只是作者的說法，**實際做的事要看程式碼**。

</details>

## 8. 誰先誰後？

讀讀看 · 讀完第 15 集

```rust,editable
fn main() {
    let result: Vec<i32> = [1, 2, 3, 4]
        .into_iter()
        .map(|x| {
            println!("平方 {}", x);
            x * x
        })
        .filter(|x| {
            println!("檢查 {}", x);
            *x > 1
        })
        .take(1)
        .collect();
    println!("{:?}", result);
}
```

會依序印出哪五行？

<details>
<summary>提示</summary>

`collect` 向 `take` 要一個，`take` 向 `filter` 要，`filter` 向 `map` 要。一個走完整條路，才換下一個。

</details>

<details>
<summary>解答</summary>

```text
平方 1
檢查 1
平方 2
檢查 4
[4]
```

1 沒有通過檢查，所以繼續要下一個。4 通過了，`take(1)` 已經拿到需要的數量，於是 3 和 4 連平方都沒有算。

</details>

## 9. 什麼都沒發生

修修看 · 讀完第 15 集

這段程式可以編譯，執行後卻什麼都沒有印出來：

```rust,editable
fn main() {
    let names = ["小明", "小華"];
    names.iter().map(|n| println!("你好，{}", n));
}
```

<details>
<summary>提示</summary>

看看編譯器的警告。誰來要結果？

</details>

<details>
<summary>解答</summary>

`map` 只是記下要做的事，沒有人要結果，它就不會動手。`map` 的用途是把東西**變成**別的東西，如果只是想對每個元素做一件事，用 `for` 最清楚：

```rust
fn main() {
    let names = ["小明", "小華"];
    for n in names {
        println!("你好，{}", n);
    }
}
```

迭代器也有一個專門做這件事的方法 `for_each`，寫成 `names.iter().for_each(|n| println!("你好，{}", n));`，會真的執行。

</details>
