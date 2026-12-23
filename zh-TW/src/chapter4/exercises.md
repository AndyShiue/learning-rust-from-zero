# 第 4 章習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

這一章的「修修看」特別值得做。和編譯器來回幾次，會比背規則更快抓到感覺。

## 1. 鑰匙圈在誰手上？

想想看 · 讀完第 4 集

```rust,editable
fn wrap(text: String) -> String {
    format!("【{}】", text)
}

fn main() {
    let a = String::from("公告");
    let b = a;
    let c = wrap(b);
    println!("{}", c);
}
```

「公告」這段文字的擁有者，依序是誰？它在什麼時候被清理掉？

<details>
<summary>提示</summary>

`let b = a;` 是 move，把 `b` 傳進函數也是。`format!` 會建立一個新的 `String`。

</details>

<details>
<summary>解答</summary>

依序是 `a`、`b`、`wrap` 裡的 `text`。`wrap` 結束時，`text` 離開作用域，「公告」就被清理了。

`c` 擁有的是 `format!` 新做出來的「【公告】」，那是另一個保險箱，等 `main` 結束才清理。

</details>

## 2. 不能加的 `Copy`

修修看 · 讀完第 7 集

```rust,editable,compile_fail
#[derive(Debug, Clone, Copy)]
struct Book {
    title: String,
    pages: i32,
}

fn main() {
    let a = Book { title: String::from("Rust 入門"), pages: 300 };
    let b = a;
    println!("{:?} {:?}", a, b);
}
```

為什麼不能編譯？在 `a` 和 `b` 都還能用的條件下修好它。

<details>
<summary>提示</summary>

哪一個欄位不是 `Copy`？不能自動複製的話，要怎麼明確地複製？

</details>

<details>
<summary>解答</summary>

`title` 是 `String`，它管理著 heap 上的資料，不能隨便抄一份，所以 `Book` 也不能是 `Copy`。拿掉 `Copy`，改用 `.clone()`：

```rust
#[derive(Debug, Clone)]
struct Book {
    title: String,
    pages: i32,
}

fn main() {
    let a = Book { title: String::from("Rust 入門"), pages: 300 };
    let b = a.clone();
    println!("{:?} {:?}", a, b);
}
```

</details>

## 3. 印兩次

修修看 · 讀完第 8 集

```rust,editable,compile_fail
fn print_title(title: String) {
    println!("== {} ==", title);
}

fn main() {
    let title = String::from("購物清單");
    print_title(title);
    print_title(title);
}
```

有兩種方法可以修好它。哪一種比較好？

<details>
<summary>提示</summary>

一種是多做一份，一種是用借的。

</details>

<details>
<summary>解答</summary>

第一種：第一次呼叫時寫 `print_title(title.clone())`。可以動，但為了印個標題就複製一份文字。

第二種：讓函數用借的。它只需要看，不需要擁有：

```rust
fn print_title(title: &String) {
    println!("== {} ==", title);
}

fn main() {
    let title = String::from("購物清單");
    print_title(&title);
    print_title(&title);
}
```

第二種比較好，問題的根源在函數的簽名：它要求了自己不需要的所有權。讀完第 12 集，你還會想把參數改成 `&str`。

</details>

## 4. 兩個變數，一個數字？

讀讀看 · 讀完第 9 集

```rust,editable
fn add_one(mut n: i32) {
    n += 1;
    println!("{}", n);
}

fn really_add_one(n: &mut i32) {
    *n += 1;
}

fn main() {
    let mut x = 5;
    let y = x;

    add_one(x);
    println!("{}", x);

    really_add_one(&mut x);
    println!("{} {}", x, y);
}
```

會印出哪三行？

<details>
<summary>提示</summary>

`i32` 是 `Copy`。`add_one` 收到的是原本的 `x`，還是抄出來的一份？

</details>

<details>
<summary>解答</summary>

```text
6
5
6 5
```

`add_one(x)` 拿到的是複製出來的 5，它改的是自己那一份，外面的 `x` 不受影響。`really_add_one` 拿到的是可變參考，順著它改到了真正的 `x`。

`y` 在一開始就抄了一份 5，之後 `x` 怎麼變都和它無關。

</details>

## 5. 還有人在看

修修看 · 讀完第 10 集

```rust,editable,compile_fail
fn main() {
    let mut note = String::from("明天開會");
    let old = &note;

    note.push_str("，記得帶筆電");

    println!("原本是：{}", old);
    println!("現在是：{}", note);
}
```

只靠**移動一行**的順序，能不能修好？如果一定要在修改之後，還印得出原本的內容呢？

<details>
<summary>提示</summary>

借用到最後一次使用為止。哪一行是 `old` 的最後一次使用？

</details>

<details>
<summary>解答</summary>

把印出 `old` 的那一行移到修改之前，借用就會提早結束：

```rust
fn main() {
    let mut note = String::from("明天開會");
    let old = &note;
    println!("原本是：{}", old);

    note.push_str("，記得帶筆電");
    println!("現在是：{}", note);
}
```

如果修改之後還需要原本的內容，參考就幫不上忙了，因為它看到的一定是同一份文字。這時真的需要兩份，用 `let old = note.clone();`。

想清楚需要的是「看一下」還是「留一份」，就知道該借用還是該 `clone`。

</details>

## 6. 銀行帳戶

想想看 · 讀完第 11 集

`Account` 有四個方法，各該用 `&self`、`&mut self` 還是 `self`？

1. `balance`：查詢餘額。
2. `deposit`：存一筆錢進去。
3. `close`：結清帳戶，把剩下的錢全部領出來，之後帳戶就不存在了。
4. `has_more_than`：和另一個帳戶比較，看誰的錢多。

<details>
<summary>提示</summary>

照第 11 集的順序問：只要讀嗎？需要改嗎？做完之後這個帳戶還有存在的必要嗎？第 4 個方法的「另一個帳戶」也要想一下該怎麼傳。

</details>

<details>
<summary>解答</summary>

```rust
struct Account {
    money: i32,
}

impl Account {
    fn balance(&self) -> i32 {
        self.money
    }

    fn deposit(&mut self, amount: i32) {
        self.money += amount;
    }

    fn close(self) -> i32 {
        self.money
    }

    fn has_more_than(&self, other: &Account) -> bool {
        self.money > other.money
    }
}

fn main() {
    let mut a = Account { money: 100 };
    let b = Account { money: 250 };

    a.deposit(200);
    println!("{}", a.balance());         // 300
    println!("{}", a.has_more_than(&b)); // true
    println!("{}", a.close());           // 300
    println!("{}", b.balance());         // 250
}
```

`balance` 和 `close` 的內容一模一樣，都是交出 `self.money`，差別只在簽名。`close` 拿走了整個帳戶，所以結清之後再呼叫 `a.deposit(50)`，根本不能編譯。**「關掉的帳戶不能再存錢」這條規則，是由型別保證的**，不用在每個方法裡檢查。

</details>

## 7. 只看簽名

讀讀看 · 讀完第 14 集

不看內容，只看這四個簽名，說說看每個函數會怎麼對待你的資料：

```rust,ignore
fn total(prices: &[i32]) -> i32
fn sort(names: &mut Vec<String>)
fn into_message(words: Vec<String>) -> String
fn contains(names: &[String], target: &str) -> bool
```

呼叫之後，哪一個會讓你原本的變數不能再用？

<details>
<summary>提示</summary>

有 `&` 是借來看，有 `&mut` 是借來改，都沒有是拿走。

</details>

<details>
<summary>解答</summary>

- `total`：讀一排整數，給你一個整數。你的資料不會變。
- `sort`：會修改你的 `Vec`，沒有要回傳什麼。從名字猜得出來，它會把順序排好。
- `into_message`：把整個 `Vec` **拿走**，做成一個 `String`。呼叫之後原本的變數不能再用。
- `contains`：讀一排名字和一段文字，回答有或沒有。

只有 `into_message` 會把資料用掉。這個名字也是 Rust 的習慣：`into` 開頭的函數，通常會拿走原本的值，換成另一種東西給你。

</details>

## 8. 待辦清單

寫寫看 · 讀完第 14 集

寫一個 `TodoList`，裡面用 `Vec<String>` 記錄事情，並提供：

- `new`：建立空的清單。
- `add`：加入一件事，參數是 `&str`。
- `print`：印出每一件事，前面加上從 1 開始的編號。

先決定每個方法該收 `&self` 還是 `&mut self`，再開始寫。

<details>
<summary>提示</summary>

`&str` 要變成 `String` 才能存起來，用 `String::from(...)`。`Vec` 的長度是 `usize`，所以編號可以用一個自己加 1 的變數。

</details>

<details>
<summary>解答</summary>

```rust
struct TodoList {
    items: Vec<String>,
}

impl TodoList {
    fn new() -> Self {
        Self { items: Vec::new() }
    }

    fn add(&mut self, item: &str) {
        self.items.push(String::from(item));
    }

    fn print(&self) {
        let mut number = 1;
        for item in &self.items {
            println!("{}. {}", number, item);
            number += 1;
        }
    }
}

fn main() {
    let mut list = TodoList::new();
    list.add("買牛奶");
    list.add("讀第 5 章");
    list.print();
}
```

`print` 裡走訪的是 `&self.items`。漏掉 `&` 的話，就是想從借來的清單裡把 `Vec` 整個拿走，編譯器不會答應。

`add` 收 `&str`、存 `String`：呼叫的人只要借一段文字給它，要保存的那一份由清單自己擁有。

</details>

## 9. 一邊看一邊丟

修修看 · 讀完第 14 集

這段程式想把不及格的分數從清單裡拿掉。Rust 不讓它編譯，為什麼？換一個做法。

```rust,editable,compile_fail
fn main() {
    let mut scores = vec![80, 45, 72, 59];

    let mut i = 0;
    for score in &scores {
        if *score < 60 {
            scores.remove(i);
        }
        i += 1;
    }

    println!("{:?}", scores);
}
```

（`remove(i)` 會拿掉索引 `i` 的元素，後面的元素往前補。）

<details>
<summary>提示</summary>

與其從原本的清單裡刪，不如把**要留下來的**放進新的清單。

</details>

<details>
<summary>解答</summary>

`for` 正在借用 `scores`，這時不能修改它。而且就算可以，拿掉一個元素之後，後面的元素全部往前移，`i` 指的就不是原本那一個了。

```rust
fn main() {
    let scores = vec![80, 45, 72, 59];
    let mut passed = Vec::new();

    for score in &scores {
        if *score >= 60 {
            passed.push(*score);
        }
    }

    println!("{:?}", passed); // [80, 72]
}
```

第 6 章會學到更短的寫法，但想法是一樣的：不去改原本的資料，而是從它產生一份新的。

</details>
