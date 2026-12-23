# 第 11 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 折扣的順序

讀讀看 · 讀完第 1 集

```rust,editable
trait Discount {
    fn apply(&self, price: i32) -> i32;
}

struct Percent(i32);
struct Minus(i32);

impl Discount for Percent {
    fn apply(&self, price: i32) -> i32 {
        price * self.0 / 100
    }
}

impl Discount for Minus {
    fn apply(&self, price: i32) -> i32 {
        price - self.0
    }
}

fn total(price: i32, discounts: &[Box<dyn Discount>]) -> i32 {
    let mut price = price;
    for d in discounts {
        price = d.apply(price);
    }
    price
}

fn main() {
    let mut discounts: Vec<Box<dyn Discount>> =
        vec![Box::new(Percent(80)), Box::new(Minus(100))];
    println!("{}", total(1000, &discounts));

    discounts.reverse();
    println!("{}", total(1000, &discounts));
}
```

會印出什麼？如果改用泛型寫成 `fn total<D: Discount>(price: i32, discounts: &[D]) -> i32`，還能這樣用嗎？

<details>
<summary>提示</summary>

一個一個套用。`reverse` 會把順序反過來。

</details>

<details>
<summary>解答</summary>

```text
700
720
```

先打八折再減 100，是 800 - 100；先減 100 再打八折，是 900 × 0.8。

泛型的版本裡，`D` 只能是一種型別，所以陣列裡要嘛全部是 `Percent`，要嘛全部是 `Minus`，不能混在一起。這正是需要 `dyn` 的時候。

</details>

## 2. `enum` 還是 `dyn`？

想想看 · 讀完第 1 集

下面的情況，用 `enum` 還是 `dyn Trait` 比較合適？

1. 撲克牌的四種花色。
2. 一個畫圖的函式庫，希望使用的人能加上自己設計的圖形。
3. 計算機程式支援的加、減、乘、除。
4. 遊戲的存檔功能，玩家可以選擇存在電腦或雲端，以後社群也能自己寫新的儲存方式。

<details>
<summary>提示</summary>

種類由誰決定？以後會由**別人**增加嗎？

</details>

<details>
<summary>解答</summary>

- 1 和 3 用 `enum`。種類固定，而且都是自己決定的，`match` 還會檢查有沒有漏掉。
- 2 和 4 用 `dyn Trait`。種類開放給別人增加，你寫程式的時候根本不知道會有哪些。

</details>

## 3. 怪物清單

修修看 · 讀完第 2 集

```rust,editable,compile_fail
trait Monster {
    fn new(hp: i32) -> Self;
    fn describe(&self) -> String;
}

struct Slime {
    hp: i32,
}

struct Dragon {
    hp: i32,
}

impl Monster for Slime {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("史萊姆，血量 {}", self.hp)
    }
}

impl Monster for Dragon {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("巨龍，血量 {}", self.hp)
    }
}

fn main() {
    let all: Vec<Box<dyn Monster>> =
        vec![Box::new(Slime::new(10)), Box::new(Dragon::new(500))];
    for m in &all {
        println!("{}", m.describe());
    }
}
```

`trait` 裡的兩個函數，是哪一個讓它不能用 `dyn`？

<details>
<summary>提示</summary>

假設手上有一個 `dyn Monster`，哪一個函數「一定要知道實際的型別」才能呼叫？

</details>

<details>
<summary>解答</summary>

是 `new`。它沒有 `self`，又直接回傳 `Self`，不知道實際的型別就沒辦法呼叫。讓它退出就好，只要改 `trait` 的定義：

```rust
trait Monster {
    fn new(hp: i32) -> Self
    where
        Self: Sized;
    fn describe(&self) -> String;
}

struct Slime {
    hp: i32,
}

struct Dragon {
    hp: i32,
}

impl Monster for Slime {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("史萊姆，血量 {}", self.hp)
    }
}

impl Monster for Dragon {
    fn new(hp: i32) -> Self {
        Self { hp }
    }

    fn describe(&self) -> String {
        format!("巨龍，血量 {}", self.hp)
    }
}

fn main() {
    let all: Vec<Box<dyn Monster>> =
        vec![Box::new(Slime::new(10)), Box::new(Dragon::new(500))];
    for m in &all {
        println!("{}", m.describe());
    }
}
```

`Slime::new(10)` 還是可以用，因為那時候清楚知道是 `Slime`。

另一種做法是把 `new` 從 `trait` 拿掉，放到各自的 `impl` 裡。仔細想想，建立怪物的方式本來就不一定要統一。

</details>

## 4. 轉帳失敗的理由

寫寫看 · 讀完第 3 集

替轉帳功能定義錯誤型別 `TransferError`，有兩種情況：

- 找不到帳戶，要記住是哪個名字。
- 餘額不足，要記住還差多少。

它要能印給人看，也要有 `Error`。然後讓這個函數可以編譯，並且試試看各種輸入：

```rust,ignore
// input 是使用者輸入的金額，例如 "300"
fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
    let amount: i32 = input.trim().parse()?;
    if name != "小華" {
        return Err(TransferError::NoAccount(String::from(name)).into());
    }
    if amount > balance {
        return Err(TransferError::NotEnough { short: amount - balance }.into());
    }
    Ok(balance - amount)
}
```

<details>
<summary>提示</summary>

`Error` 需要先有 `Debug` 和 `Display`。它自己的方法都有預設實作。

</details>

<details>
<summary>解答</summary>

```rust
use std::error::Error;
use std::fmt;

#[derive(Debug)]
enum TransferError {
    NoAccount(String),
    NotEnough { short: i32 },
}

impl fmt::Display for TransferError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            TransferError::NoAccount(name) => write!(f, "找不到「{}」的帳戶", name),
            TransferError::NotEnough { short } => write!(f, "餘額不足，還差 {} 元", short),
        }
    }
}

impl Error for TransferError {}

fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
    let amount: i32 = input.trim().parse()?;
    if name != "小華" {
        return Err(TransferError::NoAccount(String::from(name)).into());
    }
    if amount > balance {
        return Err(TransferError::NotEnough { short: amount - balance }.into());
    }
    Ok(balance - amount)
}

fn main() {
    let tests = [("小華", "300"), ("小花", "300"), ("小華", "9999"), ("小華", "三百")];
    for (name, input) in tests {
        match transfer(name, 1000, input) {
            Ok(left) => println!("成功，剩下 {} 元", left),
            Err(e) => println!("失敗：{}", e),
        }
    }
}
```

最後一種「三百」不是 `TransferError`，而是 `parse` 的 `ParseIntError`。因為回傳型別是 `Box<dyn Error>`，兩種錯誤都放得進去。

</details>

## 5. 一起加起來

寫寫看 · 讀完第 6 集

寫一個函數 `add_arrays`，把兩個陣列對應的位置相加，回傳同樣長度的新陣列：`[1, 2, 3]` 和 `[10, 20, 30]` 會得到 `[11, 22, 33]`。

長度不同的話，要在**編譯時**就被擋下來。

<details>
<summary>提示</summary>

兩個參數和回傳型別，都用同一個 `N`。

</details>

<details>
<summary>解答</summary>

```rust
fn add_arrays<const N: usize>(a: [i32; N], b: [i32; N]) -> [i32; N] {
    let mut result = a;
    for i in 0..N {
        result[i] += b[i];
    }
    result
}

fn main() {
    println!("{:?}", add_arrays([1, 2, 3], [10, 20, 30])); // [11, 22, 33]
    println!("{:?}", add_arrays([5], [6])); // [11]
    // add_arrays([1, 2], [1, 2, 3]); // 長度不同，不能編譯
}
```

如果參數是兩個切片，長度不同就只能在執行的時候檢查，還要決定該怎麼辦：panic、回傳 `Result`，還是只算到比較短的為止？用 `N` 寫在型別裡，這個問題就不存在了。

</details>

## 6. 時間相加

寫寫看 · 讀完第 8 集

定義 `struct Time { hours: i32, minutes: i32 }`，讓它可以用 `+` 相加。1 小時 45 分加 30 分，要得到 2 小時 15 分，而不是 1 小時 75 分。

有餘力的話，再加上 `Display`，印成 `2:15`；`2:05` 不能變成 `2:5`。

<details>
<summary>提示</summary>

全部換成分鐘再加，最後用 `/` 和 `%` 換回來。補 0 的格式是 `{:02}`。

</details>

<details>
<summary>解答</summary>

```rust
use std::fmt;
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Time {
    hours: i32,
    minutes: i32,
}

impl Add for Time {
    type Output = Time;

    fn add(self, other: Time) -> Time {
        let total = (self.hours + other.hours) * 60 + self.minutes + other.minutes;
        Time { hours: total / 60, minutes: total % 60 }
    }
}

impl fmt::Display for Time {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}:{:02}", self.hours, self.minutes)
    }
}

fn main() {
    let movie = Time { hours: 1, minutes: 45 };
    let rest = Time { hours: 0, minutes: 30 };
    println!("{}", movie + rest); // 2:15
    println!("{}", movie + Time { hours: 0, minutes: 20 }); // 2:05
}
```

`Time` 有 `Copy`，所以 `movie` 可以用兩次。

</details>

## 7. 耳朵好痛

修修看 · 讀完第 9 集

```rust,editable
fn set_volume(level: i32) -> u8 {
    level as u8
}

fn main() {
    println!("{}", set_volume(80));
    println!("{}", set_volume(300));
    println!("{}", set_volume(-1));
}
```

音量應該在 0 到 100 之間。現在會印出什麼？請修好它，超過的算 100，負的算 0。

<details>
<summary>提示</summary>

`as` 只留下放得下的位元。先用 `min` 和 `max` 把數字限制在範圍內，再轉換。

</details>

<details>
<summary>解答</summary>

現在會印出 80、44、255。使用者想關掉聲音再往下按一格，就變成最大聲。

```rust
fn set_volume(level: i32) -> u8 {
    level.clamp(0, 100) as u8
}

fn main() {
    println!("{}", set_volume(80));  // 80
    println!("{}", set_volume(300)); // 100
    println!("{}", set_volume(-1));  // 0
}
```

`clamp(0, 100)` 就是 `max(0).min(100)`，把數字夾在中間。限制好範圍之後，`as` 一定放得下，這時候用它就沒有問題。

</details>

## 8. 自己呼叫自己的巨集

讀讀看 · 讀完第 13 集

```rust,editable
macro_rules! largest {
    ($x:expr) => {
        $x
    };
    ($x:expr, $($rest:expr),+) => {{
        let a = $x;
        let b = largest!($($rest),+);
        if a > b { a } else { b }
    }};
}

fn main() {
    println!("{}", largest!(3));
    println!("{}", largest!(3, 8, 5));
    println!("{}", largest!(1 + 1, 2 * 2));
}
```

會印出什麼？`largest!(3, 8, 5)` 會一步一步變成什麼樣子？

<details>
<summary>提示</summary>

只有一個的時候走第一個分支。有很多個的時候，`$x` 抓住第一個，其他的都在 `$rest`。

</details>

<details>
<summary>解答</summary>

```text
3
8
4
```

`largest!(3, 8, 5)` 展開之後大約是這樣：

```rust,ignore
{
    let a = 3;
    let b = {
        let a = 8;
        let b = 5; // largest!(5) 就是 5
        if a > b { a } else { b }
    };
    if a > b { a } else { b }
}
```

巨集也可以遞迴，每次少一個，直到只剩一個。先存進 `a` 和 `b` 也是有原因的：如果直接寫 `if $x > ... { $x }`，那個表達式就會執行兩次。

</details>

## 9. 更短的錯誤型別

改改看 · 讀完第 15 集

用 `thiserror` 改寫第 4 題的 `TransferError`。`transfer` 和 `main` 都不用動。

<details>
<summary>提示</summary>

`#[error("...")]` 裡，沒有名字的欄位寫 `{0}`，有名字的寫 `{名字}`。

</details>

<details>
<summary>解答</summary>

```rust
# extern crate thiserror;
#
# use std::error::Error;
#[derive(Debug, thiserror::Error)]
enum TransferError {
    #[error("找不到「{0}」的帳戶")]
    NoAccount(String),
    #[error("餘額不足，還差 {short} 元")]
    NotEnough { short: i32 },
}
#
# fn transfer(name: &str, balance: i32, input: &str) -> Result<i32, Box<dyn Error>> {
#     let amount: i32 = input.trim().parse()?;
#     if name != "小華" {
#         return Err(TransferError::NoAccount(String::from(name)).into());
#     }
#     if amount > balance {
#         return Err(TransferError::NotEnough { short: amount - balance }.into());
#     }
#     Ok(balance - amount)
# }
#
# fn main() {
#     let tests = [("小華", "300"), ("小花", "300"), ("小華", "9999"), ("小華", "三百")];
#     for (name, input) in tests {
#         match transfer(name, 1000, input) {
#             Ok(left) => println!("成功，剩下 {} 元", left),
#             Err(e) => println!("失敗：{}", e),
#         }
#     }
# }
```

（`transfer` 和 `main` 藏起來了。）

這裡寫成 `thiserror::Error`，是因為檔案裡已經有 `use std::error::Error;`，直接寫 `Error` 會分不清楚是哪一個。

兩個 `impl` 都不見了，訊息就寫在每個變體上面，要增加新的錯誤也不會忘記寫訊息。

</details>

## 10. 有漏洞的保證

想想看 · 讀完第 16 集

```rust,editable
/// 取出中間的元素。
fn middle(v: &[i32]) -> i32 {
    // SAFETY: 長度除以 2 一定比長度小，所以在範圍內
    unsafe { *v.get_unchecked(v.len() / 2) }
}

fn main() {
    println!("{}", middle(&[1, 2, 3]));
    println!("{}", middle(&[7]));
}
```

（`get_unchecked` 會直接取出元素，不檢查範圍。）

執行起來都是對的，但 `// SAFETY:` 說的理由有漏洞。有哪一種切片會讓它出事？

<details>
<summary>提示</summary>

「長度除以 2 一定比長度小」，對每一個長度都成立嗎？從小的開始試。

</details>

<details>
<summary>解答</summary>

**空的切片**。0 除以 2 是 0，沒有比 0 小。`middle(&[])` 會讀到不屬於它的記憶體，這是未定義行為。

麻煩的是，`middle` 看起來是一個安全的函數，任何人都可以傳空的切片進去，不需要寫 `unsafe`。所以錯的是 `middle`，不是呼叫的人。

最好的修法是不要用 `unsafe`：

```rust
fn middle(v: &[i32]) -> Option<i32> {
    v.get(v.len() / 2).copied()
}

fn main() {
    println!("{:?}", middle(&[1, 2, 3])); // Some(2)
    println!("{:?}", middle(&[])); // None
}
```

檢查一次範圍幾乎不花時間。檢查別人的 `unsafe` 時，就像這樣：先讀 `// SAFETY:`，再努力找一個反例。

</details>

## 11. 什麼時候才準備？

讀讀看 · 讀完第 18 集

```rust,editable
use std::sync::LazyLock;

static MENU: LazyLock<Vec<&str>> = LazyLock::new(|| {
    println!("準備菜單");
    vec!["咖哩飯", "拉麵"]
});

fn main() {
    println!("開門");
    let hungry = false;
    if hungry {
        println!("{}", MENU[0]);
    }
    println!("客人來了");
    println!("{}", MENU[1]);
    println!("{}", MENU.len());
}
```

「準備菜單」會出現幾次？在哪裡？

<details>
<summary>提示</summary>

寫在程式裡不算使用，真的執行到那一行才算。

</details>

<details>
<summary>解答</summary>

```text
開門
客人來了
準備菜單
拉麵
2
```

`if` 裡面沒有執行，所以不算。第一次真的用到是 `MENU[1]`，這時候才準備，而且只準備一次。

「準備菜單」出現在「拉麵」的**前面**，因為要先拿到值，才有東西可以印。

</details>
