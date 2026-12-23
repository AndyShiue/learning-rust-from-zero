# 第 5 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

這一章有好幾題只要讀、不用寫。能把簽名看懂，就已經學到這一章最重要的東西了。

## 1. 哪幾行可以編譯？

想想看 · 讀完第 2 集

```rust,ignore
struct Pair<T> {
    first: T,
    second: T,
}

let a = Pair { first: 1, second: 2 };
let b = Pair { first: 1, second: "二" };
let c = Pair { first: "一", second: "二" };
let d: Pair<i32> = Pair { first: "一", second: "二" };
```

如果很想要 `b` 這種組合，`Pair` 要怎麼改？

<details>
<summary>提示</summary>

同一個 `T` 只能是一種型別。

</details>

<details>
<summary>解答</summary>

`a` 和 `c` 可以，型別分別是 `Pair<i32>` 和 `Pair<&str>`。

`b` 不行，因為 `T` 不能同時是 `i32` 和 `&str`。`d` 也不行，等號右邊是 `Pair<&str>`，和標註的 `Pair<i32>` 是不同的型別。

想讓兩邊的型別不同，就用兩個參數：

```rust
struct Pair<A, B> {
    first: A,
    second: B,
}

fn main() {
    let b = Pair { first: 1, second: "二" };
    println!("{} {}", b.first, b.second);
}
```

改了之後，`a` 和 `c` 還是可以用，因為 `A` 和 `B` 剛好相同也沒關係。

</details>

## 2. 不要 panic

改改看 · 讀完第 9 集

這個函數遇到太短的資料就會 panic。改成回傳 `Option<i32>`，讓呼叫的人決定怎麼辦：

```rust,editable
fn sum_of_ends(nums: &[i32]) -> i32 {
    nums[0] + nums[nums.len() - 1]
}

fn main() {
    println!("{}", sum_of_ends(&[3, 1, 4]));
}
```

<details>
<summary>提示</summary>

哪一種輸入會出問題？用切片的 pattern 可以把那種情況分出來，還要記得只有一個元素的情況。

</details>

<details>
<summary>解答</summary>

```rust
fn sum_of_ends(nums: &[i32]) -> Option<i32> {
    match nums {
        [] => None,
        [only] => Some(only + only),
        [first, .., last] => Some(first + last),
    }
}

fn main() {
    println!("{:?}", sum_of_ends(&[3, 1, 4])); // Some(7)
    println!("{:?}", sum_of_ends(&[5]));       // Some(10)
    println!("{:?}", sum_of_ends(&[]));        // None
}
```

原本的版本遇到空切片時，一開始的 `nums[0]` 就會 panic，因為連第一個元素都沒有。就算沒有這一半，後面的 `nums.len() - 1` 也會出錯，因為 `usize` 不能是負數。

學了 `?` 之後，還可以寫得更短：`Some(nums.first()? + nums.last()?)`。

</details>

## 3. 用 `?` 整理

改改看 · 讀完第 11 集

`average` 只有最後一行是重點，其他都在處理錯誤。用 `?` 改寫：

```rust,editable
fn check(score: i32) -> Result<i32, String> {
    if score >= 0 && score <= 100 {
        Ok(score)
    } else {
        Err(format!("分數不合理：{}", score))
    }
}

fn average(a: i32, b: i32) -> Result<i32, String> {
    let a = match check(a) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    let b = match check(b) {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    Ok((a + b) / 2)
}

fn main() {
    println!("{:?}", average(80, 90));
    println!("{:?}", average(80, 900));
    println!("{:?}", average(-1, 900));
}
```

最後一行兩個分數都不合理，會看到哪一個錯誤？

<details>
<summary>提示</summary>

整個 `match` 就是一個 `?`。

</details>

<details>
<summary>解答</summary>

```rust
fn check(score: i32) -> Result<i32, String> {
    if score >= 0 && score <= 100 {
        Ok(score)
    } else {
        Err(format!("分數不合理：{}", score))
    }
}

fn average(a: i32, b: i32) -> Result<i32, String> {
    Ok((check(a)? + check(b)?) / 2)
}

fn main() {
    println!("{:?}", average(80, 90));
    println!("{:?}", average(80, 900));
    println!("{:?}", average(-1, 900));
}
```

最後一行會看到 `-1` 的錯誤。第一個 `?` 就離開函數了，`check(b)` 根本沒有執行。

</details>

## 4. 只要會這兩件事

寫寫看 · 讀完第 12 集

設計一個 `trait Shape`：實作的人只需要提供 `name` 和 `area`，就能自動得到 `describe`，回傳像「正方形的面積是 9」這樣的文字。替 `Square(f64)` 和 `Rectangle` 實作它。

<details>
<summary>提示</summary>

`describe` 要有大括號（預設實作），裡面呼叫 `self.name()` 和 `self.area()`。

</details>

<details>
<summary>解答</summary>

```rust
trait Shape {
    fn name(&self) -> String;
    fn area(&self) -> f64;

    fn describe(&self) -> String {
        format!("{}的面積是 {}", self.name(), self.area())
    }
}

struct Square(f64);

struct Rectangle {
    width: f64,
    height: f64,
}

impl Shape for Square {
    fn name(&self) -> String {
        String::from("正方形")
    }
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Shape for Rectangle {
    fn name(&self) -> String {
        String::from("長方形")
    }
    fn area(&self) -> f64 {
        self.width * self.height
    }
}

fn main() {
    println!("{}", Square(3.0).describe());
    println!("{}", Rectangle { width: 2.0, height: 5.0 }.describe());
}
```

以後新增三角形，`describe` 一個字都不用寫。

</details>

## 5. 幾點幾分

寫寫看 · 讀完第 15 集

替下面的 `Time` 實作 `Display`，讓它印成 `14:30`。小心，九點五分要印成 `9:05`，不是 `9:5`。

```rust,ignore
struct Time {
    hour: i32,
    minute: i32,
}
```

<details>
<summary>提示</summary>

分鐘小於 10 的時候，要多寫一個 0。`write!` 會回傳 `fmt::Result`，所以 `if` 的兩邊可以各寫一個，都不加分號。

</details>

<details>
<summary>解答</summary>

```rust
use std::fmt;

struct Time {
    hour: i32,
    minute: i32,
}

impl fmt::Display for Time {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        if self.minute < 10 {
            write!(f, "{}:0{}", self.hour, self.minute)
        } else {
            write!(f, "{}:{}", self.hour, self.minute)
        }
    }
}

fn main() {
    println!("{}", Time { hour: 14, minute: 30 });
    println!("{}", Time { hour: 9, minute: 5 });
}
```

附錄一〈格式化字串進階〉裡的 `{:02}` 可以自動補 0，那麼一行就夠了。

</details>

## 6. 對不上的錯誤

修修看 · 讀完第 19 集

`?` 那一行不能編譯。不要動 `parse_price` 的內容，讓它可以使用：

```rust,editable,compile_fail
#[derive(Debug)]
enum ShopError {
    BadNumber,
    TooCheap,
}

fn parse_price(text: &str) -> Result<i32, ShopError> {
    let price = text.parse::<i32>()?;
    if price < 10 {
        return Err(ShopError::TooCheap);
    }
    Ok(price)
}

fn main() {
    println!("{:?}", parse_price("30"));
    println!("{:?}", parse_price("5"));
    println!("{:?}", parse_price("免費"));
}
```

<details>
<summary>提示</summary>

`parse::<i32>()` 失敗時給的是 `std::num::ParseIntError`。`?` 不知道怎麼把它變成 `ShopError`，你要教它。

</details>

<details>
<summary>解答</summary>

替 `ShopError` 實作 `From`：

```rust
#[derive(Debug)]
enum ShopError {
    BadNumber,
    TooCheap,
}

impl From<std::num::ParseIntError> for ShopError {
    fn from(_: std::num::ParseIntError) -> Self {
        ShopError::BadNumber
    }
}

fn parse_price(text: &str) -> Result<i32, ShopError> {
    let price = text.parse::<i32>()?;
    if price < 10 {
        return Err(ShopError::TooCheap);
    }
    Ok(price)
}

fn main() {
    println!("{:?}", parse_price("30"));
    println!("{:?}", parse_price("5"));
    println!("{:?}", parse_price("免費"));
}
```

轉換的方法只寫一次，整個程式裡的 `?` 就都能用了。

</details>

## 7. 一個答案，還是很多個？

想想看 · 讀完第 20 集

設計下面三個 `trait` 時，你會用型別參數，還是 associated type？

1. 「播放清單」：每次給你下一個東西。音樂清單給的是歌曲，影片清單給的是影片。
2. 「可以寄送到」：一個包裹可以寄到家裡，也可以寄到超商，兩種的手續不同。
3. 「可以打開」：打開箱子會得到裡面的東西，打開信封會得到信。

<details>
<summary>提示</summary>

對**同一個型別**來說，合理的答案有很多個，還是只有一個？

</details>

<details>
<summary>解答</summary>

1. associated type，例如 `type Item;`。音樂清單給的一定是歌曲，只有一個答案。
2. 型別參數，例如 `trait SendTo<Place>`。同一種包裹可以實作 `SendTo<Home>`，也可以實作 `SendTo<Store>`。
3. associated type，例如 `type Content;`。打開信封，得到的一定是信。

標準庫裡，第 1 個就是 `Iterator`，而第 2 個和 `From<T>` 的情況很像。

</details>

## 8. 比較大的那個

修修看 · 讀完第 22 集

```rust,editable,compile_fail
#[derive(Debug)]
struct Player {
    level: i32,
    name: String,
}

fn bigger<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", bigger(3, 7));

    let a = Player { level: 5, name: String::from("小明") };
    let b = Player { level: 9, name: String::from("小華") };
    println!("{:?}", bigger(a, b));
}
```

有兩個地方要改。

<details>
<summary>提示</summary>

`bigger` 用到了 `>`，但沒有要求 `T` 會比大小。要求了之後，`Player` 也要符合才行。

</details>

<details>
<summary>解答</summary>

```rust
#[derive(Debug, PartialEq, PartialOrd)]
struct Player {
    level: i32,
    name: String,
}

fn bigger<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", bigger(3, 7));

    let a = Player { level: 5, name: String::from("小明") };
    let b = Player { level: 9, name: String::from("小華") };
    println!("{:?}", bigger(a, b));
}
```

`level` 是第一個欄位，所以會先比等級，一樣才比名字。如果把兩個欄位的順序對調，就會先比名字，結果可能完全不同。

</details>

## 9. 說得太多的簽名

修修看 · 讀完第 23 集

函數內容沒有錯，`main` 也沒有做什麼危險的事，但不能編譯。只改 `label` 的**簽名**，讓它通過：

```rust,editable,compile_fail
fn label<'a>(text: &'a str, note: &'a str) -> &'a str {
    println!("備註：{}", note);
    text
}

fn main() {
    let title = String::from("第一章");
    let result;
    {
        let note = String::from("初稿");
        result = label(&title, &note);
    }
    println!("{}", result);
}
```

<details>
<summary>提示</summary>

這個簽名說「回傳的參考可能來自 `text` 或 `note`」。這是真的嗎？

</details>

<details>
<summary>解答</summary>

```rust
fn label<'a>(text: &'a str, note: &str) -> &'a str {
    println!("備註：{}", note);
    text
}

fn main() {
    let title = String::from("第一章");
    let result;
    {
        let note = String::from("初稿");
        result = label(&title, &note);
    }
    println!("{}", result);
}
```

回傳值從來不會是 `note`，所以不該把它標成 `'a`。簽名說了不存在的關係，編譯器就只能相信，於是把沒問題的程式擋下來。

看到生命週期的錯誤時，除了檢查資料活得夠不夠久，也可以問問：**簽名說的是實話嗎？**

</details>

## 10. 關燈的順序

讀讀看 · 讀完第 27 集

```rust,editable
struct Lamp(&'static str);

impl Drop for Lamp {
    fn drop(&mut self) {
        println!("關掉{}", self.0);
    }
}

fn main() {
    let _hall = Lamp("走廊");
    let desk = Lamp("書桌");
    {
        let _bed = Lamp("床頭");
        println!("睡前看書");
    }
    drop(desk);
    let _door = Lamp("門口");
    println!("出門");
}
```

會依序印出哪六行？

<details>
<summary>提示</summary>

離開大括號時清理裡面的；`drop(...)` 是立刻清理；其餘的在 `main` 結束時，後建立的先清理。

</details>

<details>
<summary>解答</summary>

```text
睡前看書
關掉床頭
關掉書桌
出門
關掉門口
關掉走廊
```

</details>

## 11. 共用的黑板

讀讀看 · 讀完第 32 集

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let board = Rc::new(RefCell::new(vec!["第一則"]));
    let ming = Rc::clone(&board);
    println!("{}", Rc::strong_count(&board));

    ming.borrow_mut().push("第二則");
    println!("{}", board.borrow().len());

    drop(ming);
    println!("{}", Rc::strong_count(&board));
    println!("{:?}", board.borrow());
}
```

會印出什麼？`drop(ming)` 之後，小明寫的那一則還在嗎？

<details>
<summary>提示</summary>

`ming` 和 `board` 是同一塊黑板的兩把鑰匙。

</details>

<details>
<summary>解答</summary>

```text
2
2
1
["第一則", "第二則"]
```

還在。`drop(ming)` 只是少了一把鑰匙，黑板的內容不受影響，要等最後一把鑰匙消失才會清理。

</details>

## 12. 讀簽名

想想看 · 讀完第 33 集

不看內容，只看簽名，說說看下面每個函數大概在做什麼，又對呼叫的人承諾了什麼：

```rust,ignore
fn largest<T: Ord + Clone>(items: &[T]) -> Option<T>
fn pick<'a>(lines: &[&'a str], n: usize) -> Option<&'a str>
fn clean(name: &str) -> Cow<'_, str>
fn save(note: impl Into<String>) -> Result<(), SaveError>
fn announce(items: &[impl Display])
```

<details>
<summary>提示</summary>

一次只看一個部分：收什麼？用借的還是拿走？對型別有什麼要求？回傳的是什麼，可能沒有或失敗嗎？

</details>

<details>
<summary>解答</summary>

- `largest`：從一排東西裡找最大的，只要求可以排順序、可以複製。給你的是**另外複製的一份**，而且可能沒有（清單是空的）。
- `pick`：挑出第 `n` 行，可能沒有。回傳的文字借自**原本的那些文字**，和 `lines` 這個切片無關，所以就算裝著它們的 `Vec` 不見了，結果還是可以用。
- `clean`：整理名字。如果本來就很乾淨，直接借給你；需要修改才會產生新的文字。
- `save`：收下任何可以變成 `String` 的東西並**拿走**，做的事可能失敗，成功時沒有要給你的東西。
- `announce`：收一排「可以給人看」的東西，沒有回傳值，看起來是要把它們印出來。

你可能發現，光看簽名就能知道這麼多。讀陌生的程式時，先把每個函數的簽名看過一遍，常常就能掌握它的架構。

</details>
