# 第 2 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 哪一個 `x`？

讀讀看 · 讀完第 2 集

```rust,editable
fn main() {
    let x = 10;
    {
        let x = x * 2;
        println!("{}", x);
    }
    let x = x + 1;
    println!("{}", x);
}
```

這裡有幾個叫 `x` 的變數？會印出什麼？

<details>
<summary>提示</summary>

數一數有幾個 `let`。離開大括號之後，`x` 指的是哪一個？

</details>

<details>
<summary>解答</summary>

```text
20
11
```

有三個。大括號裡的 `x` 是用外面的 10 算出來的 20，離開大括號就消失。接著 `let x = x + 1;` 用的是最外面、一直都是 10 的那個 `x`，所以得到 11。

</details>

## 2. 兩個錯誤

修修看 · 讀完第 8 集

這個函數想算長方形的面積，但有兩個地方錯了：

```rust,editable,compile_fail
fn area(width: i32, height) -> i32 {
    width * height;
}

fn main() {
    println!("{}", area(4, 5));
}
```

<details>
<summary>提示</summary>

一個錯在簽名，一個錯在函數體。可以改好一個，執行，再看編譯器說什麼。

</details>

<details>
<summary>解答</summary>

`height` 沒有寫型別；最後一行多了分號，算好的面積被丟掉了。

```rust
fn area(width: i32, height: i32) -> i32 {
    width * height
}

fn main() {
    println!("{}", area(4, 5));
}
```

</details>

## 3. 重複的折扣

改改看 · 讀完第 8 集

買滿 300 元折 30 元。下面的程式對三樣商品做了同樣的計算：

```rust,editable
fn main() {
    let pens = 120 * 3;
    let pens = if pens >= 300 { pens - 30 } else { pens };

    let books = 250 * 2;
    let books = if books >= 300 { books - 30 } else { books };

    let erasers = 15 * 4;
    let erasers = if erasers >= 300 { erasers - 30 } else { erasers };

    println!("一共 {} 元", pens + books + erasers);
}
```

把重複的部分收進函數。順便想一想：`300` 和 `30` 該怎麼處理？

<details>
<summary>提示</summary>

三次計算之間，不一樣的只有單價和數量，它們就是參數。折扣的規則是固定的數字，第 1 集教過怎麼替它們取名字。

</details>

<details>
<summary>解答</summary>

```rust
const DISCOUNT_FROM: i32 = 300;
const DISCOUNT: i32 = 30;

fn subtotal(price: i32, count: i32) -> i32 {
    let total = price * count;
    if total >= DISCOUNT_FROM { total - DISCOUNT } else { total }
}

fn main() {
    println!("一共 {} 元", subtotal(120, 3) + subtotal(250, 2) + subtotal(15, 4));
}
```

原本的寫法，如果改成滿 500 元折 60 元，要改六個地方，漏掉一個也不會有人提醒你。現在只要改最上面兩行。

</details>

## 4. 遊樂園的規則

讀讀看 · 讀完第 9 集

```rust,editable
fn ticket_price(age: i32, height: i32) -> i32 {
    if height < 110 {
        return 0;
    }
    if age >= 65 {
        return 100;
    }

    if age < 18 { 150 } else { 200 }
}

fn main() {
    println!("{}", ticket_price(30, 170));
    println!("{}", ticket_price(70, 160));
    println!("{}", ticket_price(5, 100));
    println!("{}", ticket_price(12, 150));
}
```

會印出哪四個數字？試著用一句話說出票價的規則。

<details>
<summary>提示</summary>

`return` 會立刻離開函數。走到最後一行的時候，前面兩個條件一定都不成立。

</details>

<details>
<summary>解答</summary>

```text
200
100
0
150
```

「身高不到 110 公分免費；其他人滿 65 歲是 100 元，未滿 18 歲是 150 元，剩下的是 200 元。」

注意 5 歲、100 公分的小孩是因為身高而免費，不是因為年齡。

</details>

## 5. 拆開數字

讀讀看 · 讀完第 10 集

```rust,editable
fn mystery(n: u32) -> u32 {
    if n < 10 {
        n
    } else {
        n % 10 + mystery(n / 10)
    }
}

fn main() {
    println!("{}", mystery(4096));
}
```

會印出多少？這個函數該取什麼名字比較好？

<details>
<summary>提示</summary>

`4096 % 10` 是 6，`4096 / 10` 是 409。一個除以 10 的餘數，就是它的最後一位數。

</details>

<details>
<summary>解答</summary>

```text
19
```

`6 + 9 + 0 + 4`，也就是把每一位數加起來，所以叫 `sum_of_digits` 比較好。

用第 10 集的訣竅來讀：先確認它會停，每次除以 10 都少一位數，總會小於 10。再假設 `mystery(409)` 會正確算出 409 的各位數總和 13，那麼 4096 的答案就是 `6 + 13`。

</details>

## 6. 停不下來的倒數

想想看 · 讀完第 10 集

這個函數每次倒數兩格。呼叫 `countdown(6)` 沒有問題，那 `countdown(5)` 呢？

```rust,no_run
fn countdown(n: i32) {
    if n == 0 {
        println!("發射！");
        return;
    }
    println!("{}", n);
    countdown(n - 2);
}

fn main() {
    countdown(5);
}
```

<details>
<summary>提示</summary>

寫下每次呼叫時的 `n`：5、3、1，然後呢？

</details>

<details>
<summary>解答</summary>

`n` 依序是 5、3、1、-1、-3……它**跳過了 0**，所以永遠不會停，直到記憶體用完，程式崩潰。

把 base case 改成 `n <= 0` 就安全了。只寫了「什麼時候停」還不夠，還要確定每次呼叫**真的會走到那裡**。

</details>

## 7. 幾個人及格？

寫寫看 · 讀完第 12 集

有一個分數的陣列 `[80, 45, 72, 59, 60, 91]`，算出有幾個人及格（60 分以上），並印出來。

<details>
<summary>提示</summary>

形狀和累加總分一樣，只是遇到及格的分數時，把計數加 1。

</details>

<details>
<summary>解答</summary>

```rust
fn main() {
    let scores = [80, 45, 72, 59, 60, 91];
    let mut passed = 0;

    for score in scores {
        if score >= 60 {
            passed += 1;
        }
    }

    println!("{} 個人及格", passed);
}
```

答案是 4 個人。

</details>

## 8. 窗戶裡的編號

讀讀看 · 讀完第 13 集

```rust,editable
fn main() {
    let temps = [28, 30, 31, 29, 27];
    let part = &temps[1..4];

    println!("{:?}", part);
    println!("{}", part[0]);
    println!("{}", part[2]);
}
```

會印出什麼？如果再加一行 `println!("{}", part[3]);` 會怎樣？

<details>
<summary>提示</summary>

從窗戶看進去的第一個，編號是多少？

</details>

<details>
<summary>解答</summary>

```text
[30, 31, 29]
30
29
```

切片的索引也是從 0 開始數，數的是**從窗戶看到的**第幾個，和它在原本陣列裡的位置無關。所以 `part[0]` 是 `temps[1]`。

`part` 只看得到 3 個值，`part[3]` 超出範圍，雖然 `temps` 的那個位置明明還有東西。

</details>

## 9. 數一數有幾個偶數

寫寫看 · 讀完第 14 集

寫一個函數 `count_even`，傳入一排整數，回傳裡面有幾個偶數。不管傳進來的資料有多長，都要能用。

<details>
<summary>提示</summary>

參數的型別要選不包含長度的那一種。偶數的判斷用 `%`。

</details>

<details>
<summary>解答</summary>

```rust
fn count_even(nums: &[i32]) -> i32 {
    let mut count = 0;
    for n in nums {
        if n % 2 == 0 {
            count += 1;
        }
    }
    count
}

fn main() {
    println!("{}", count_even(&[1, 2, 3, 4])); // 2
    println!("{}", count_even(&[7, 9]));       // 0
    println!("{}", count_even(&[2; 5]));       // 5
}
```

參數如果寫 `[i32; 4]`，第二次呼叫就不能編譯了。

</details>

## 10. 切在哪裡？

讀讀看 · 讀完第 15 集

```rust,editable
fn main() {
    let s = "Rust 語言";
    println!("{}", &s[0..4]);
    println!("{}", &s[5..8]);
}
```

會印出什麼？把最後一行改成 `&s[5..9]` 會怎樣？

<details>
<summary>提示</summary>

英文字母和空白各佔 1 個 byte，中文字各佔 3 個。「語」從第幾個 byte 開始？

</details>

<details>
<summary>解答</summary>

```text
Rust
語
```

`Rust` 是 0 到 3，空白是 4，「語」是 5 到 7，「言」是 8 到 10。`5..9` 切在「言」的中間，程式會 panic。

</details>
