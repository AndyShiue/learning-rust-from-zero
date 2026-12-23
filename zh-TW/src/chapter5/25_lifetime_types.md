# 型別上的生命週期

## 本集目標

在 `struct` 裡放參考。

## 正文

`struct` 的欄位也可以是借來的，但一定要標註：

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
    page: i32,
}

fn main() {
    let book = String::from("很久很久以前，有一台機器人。");
    let e = Excerpt { text: &book[0..18], page: 1 };
    println!("第 {} 頁：{}", e.page, e.text); // 很久很久以前
}
```

`Excerpt<'a>` 的意思是：「這裡面借用了別人的東西，那個東西在 `'a` 期間有效。」所以**摘錄不能活得比書更久**。

讀程式時，看到型別名稱後面有 `<'a>`，就知道它身上有借來的東西，不能隨便保存到以後。

`enum` 也一樣，只要有一個變體帶著參考就要標：

```rust,noplayground
enum Token<'a> {
    Word(&'a str),
    Number(i32),
}
#
# fn main() {}
```

`Number` 裡面沒有參考，但 `Token::Number(42)` 的型別還是 `Token<'a>`。生命週期是整個型別的一部分，不是某一個變體的。

### 替它寫 `impl`

和型別參數完全同一套，先宣告再使用：

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

impl<'a> Excerpt<'a> {
    fn new(text: &'a str) -> Self {
        Self { text }
    }

    fn len(&self) -> usize {
        self.text.len()
    }

    fn text(&self) -> &'a str {
        self.text
    }
}

fn main() {
    let book = String::from("robot");
    let t;
    {
        let e = Excerpt::new(&book);
        println!("{}", e.len());
        t = e.text();
    } // e 消失了，但 book 還在
    println!("{}", t);
}
```

`text` 方法特別標了 `&'a str`，說明這段文字借自**書**，不是借自 `e`。所以 `e` 消失之後，`t` 還是可以用。如果只寫 `-> &str`，照省略規則會變成和 `self` 綁在一起，這個例子就不能編譯了。

### `'_`：有，但不想取名字

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

fn print(e: &Excerpt<'_>) {
    println!("「{}」", e.text);
}

fn main() {
    print(&Excerpt { text: "開始" });
}
```

`'_` 表示「這裡有一個生命週期，請自動推斷」，和型別的 `_` 很像。寫 `&Excerpt` 也能編譯，但寫出 `'_` 可以提醒讀的人：這個型別帶著借來的東西。

上一集的省略規則，也會把型別裡的生命週期算進去：

```rust,editable
struct Excerpt<'a> {
    text: &'a str,
}

fn text_of(e: Excerpt<'_>) -> &str {
    e.text
}

fn main() {
    let book = String::from("很久很久以前");
    println!("{}", text_of(Excerpt { text: &book }));
}
```

參數裡只有 `'_` 這一個生命週期，所以回傳的 `&str` 就是它。函數結束時 `e` 已經消失了，回傳的文字卻還能用，因為它借自書，不是借自 `e`。

### 剛開始先用擁有的型別

`struct` 裡放參考，會讓所有用到它的地方都要顧慮生命週期。不確定的時候，欄位用 `String` 和 `Vec` 比較單純，等到真的需要避免複製時再考慮。

## 重點整理

- `struct`、`enum` 裡有參考時，要宣告生命週期：`struct 名字<'a> { 欄位: &'a 型別 }`。
- 這種值不能活得比它借用的資料更久。
- `impl<'a> 名字<'a>` 先宣告再使用。
- `'_` 表示有生命週期，但交給編譯器推斷。
