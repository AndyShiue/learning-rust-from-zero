# 附錄一習題

這裡的題目全部選做。五種題型的說明在[第 1 章習題](../chapter1/exercises.md)的開頭。

## 1. 有沒有被叫到？

讀讀看 · 讀完〈`&&` 和 `||` 的短路行為〉

```rust,editable
fn ask(name: &str, answer: bool) -> bool {
    println!("問{}", name);
    answer
}

fn main() {
    let result = ask("甲", true) && ask("乙", false) && ask("丙", true) || ask("丁", true);
    println!("{}", result);
}
```

誰沒有被問到？

<details>
<summary>提示</summary>

`&&` 比 `||` 優先，所以前三個是一組。

</details>

<details>
<summary>解答</summary>

```text
問甲
問乙
問丁
true
```

丙沒有被問到。乙回答 `false`，前面那一組就確定是 `false` 了，不用再問丙。但 `||` 的左邊是 `false`，所以還要問丁。

</details>

## 2. 收據

改改看 · 讀完〈格式化字串進階〉

這張收據的數字參差不齊：

```rust,editable
fn main() {
    let items = [("tea", 30.0), ("cake", 120.0), ("cookie", 45.5)];
    for (name, price) in items {
        println!("{} {}", name, price);
    }
}
```

把它改成這樣：名稱靠左佔 8 格，價錢靠右佔 8 格，固定兩位小數。

```ignore
tea        30.00
cake      120.00
cookie     45.50
```

<details>
<summary>提示</summary>

寬度和小數可以一起寫，例如 `{:>8.2}`。

</details>

<details>
<summary>解答</summary>

```rust
fn main() {
    let items = [("tea", 30.0), ("cake", 120.0), ("cookie", 45.5)];
    for (name, price) in items {
        println!("{:<8}{:>8.2}", name, price);
    }
}
```

也可以把變數名稱寫進去：`{name:<8}{price:>8.2}`。

</details>

## 3. 哪些還在？

想想看 · 讀完〈`struct` update syntax〉

```rust,ignore
struct Profile {
    name: String,
    city: String,
    age: i32,
}

let a = Profile { name: String::from("小明"), city: String::from("台北"), age: 20 };
let b = Profile { name: String::from("小華"), ..a };
```

之後 `a.name`、`a.city`、`a.age` 哪些還可以用？

<details>
<summary>提示</summary>

`..a` 只會拿走**沒有寫出來**的欄位。

</details>

<details>
<summary>解答</summary>

`a.name` 和 `a.age` 可以用，`a.city` 不行。

`b` 自己準備了名字，所以沒有拿 `a.name`。`age` 是 `Copy`，只是複製。`city` 是 `String`，被 move 走了。

`a` 已經不完整，所以也不能再把整個 `a` 拿去用。

</details>

## 4. 該用哪一個？

想想看 · 讀完〈`panic!` / `todo!` / `unimplemented!` / `unreachable!`〉

下面的情況，你會用 `Result`、`panic!`、`todo!` 還是 `unreachable!`？

1. 使用者輸入的日期格式不對。
2. 先決定好函數的簽名，內容明天再寫。
3. `match n % 2` 處理完 0 和 1 之後，剩下的那個分支（`n` 是 `u32`）。
4. 別的程式設計師呼叫你的函數時，傳進了文件上說不可以傳的 0。

<details>
<summary>提示</summary>

是誰造成的？合理嗎？繼續執行有意義嗎？

</details>

<details>
<summary>解答</summary>

1. `Result`。使用者打錯字是很正常的事，應該讓他重新輸入。
2. `todo!`。
3. `unreachable!`。除以 2 的餘數只會是 0 或 1。
4. `panic!`，並在訊息和 `# Panics` 的說明裡寫清楚。這是程式寫錯了，越早發現越好。

第 4 個也可以換個設計：讓參數的型別根本裝不下 0，例如標準庫的 `NonZeroU32`，那就連錯都不會發生。

</details>

## 5. 攤平三層 `if`

改改看 · 讀完〈`let` chains〉

```rust,editable
struct User {
    email: Option<String>,
    is_active: bool,
}

fn notify(user: Option<&User>) {
    if let Some(user) = user {
        if user.is_active {
            if let Some(email) = &user.email {
                println!("寄信到 {}", email);
            }
        }
    }
}

fn main() {
    let user = User { email: Some(String::from("ming@example.com")), is_active: true };
    notify(Some(&user));
    notify(None);
}
```

<details>
<summary>提示</summary>

用 `&&` 把三個條件接起來，順序不變。

</details>

<details>
<summary>解答</summary>

```rust
struct User {
    email: Option<String>,
    is_active: bool,
}

fn notify(user: Option<&User>) {
    if let Some(user) = user
        && user.is_active
        && let Some(email) = &user.email
    {
        println!("寄信到 {}", email);
    }
}

fn main() {
    let user = User { email: Some(String::from("ming@example.com")), is_active: true };
    notify(Some(&user));
    notify(None);
}
```

</details>

## 6. 誰擁有誰？

想想看 · 讀完〈`Rc` 迴圈與 `Weak`〉

下面每一組都想要互相找得到對方。哪一個方向用 `Rc`，哪一個方向用 `Weak`？

1. 播放清單，和裡面的歌曲。
2. 視窗，和視窗上的按鈕。
3. 主管，和他的部屬。

<details>
<summary>提示</summary>

甲消失的時候，乙應該跟著消失嗎？

</details>

<details>
<summary>解答</summary>

1. 清單用 `Rc` 指向歌曲，歌曲用 `Weak` 指回清單。刪掉清單時，沒有其他清單使用的歌曲也可以清理了。
2. 視窗用 `Rc` 指向按鈕，按鈕用 `Weak` 指回視窗。關掉視窗，按鈕就沒有意義了。
3. 兩邊都不該擁有對方！主管離職，部屬不會消失，反過來也是。比較好的做法是讓「公司」用 `Rc` 擁有所有的人，人和人之間都用 `Weak`。

第 3 組的重點是：找不到誰該擁有誰的時候，常常代表**還缺了一個真正的擁有者**。

</details>
