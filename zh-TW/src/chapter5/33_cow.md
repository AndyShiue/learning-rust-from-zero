# `Cow<'a, B>`

## 本集目標

需要時才複製，不需要就用借的。

## 正文

寫一個函數，把字串裡的空格換成底線。如果本來就沒有空格呢？

- 回傳 `String`：沒有空格也要複製一份，白費工夫。
- 回傳 `&str`：有空格時需要新的字串，沒有東西可以借。

兩種情況要的型別不同，而 `enum` 正好可以表達「不是這個，就是那個」。標準庫已經準備好了，叫做 `Cow`：

```rust,editable
use std::borrow::Cow;

fn no_spaces(text: &str) -> Cow<'_, str> {
    if text.contains(' ') {
        Cow::Owned(text.replace(' ', "_"))
    } else {
        Cow::Borrowed(text)
    }
}

fn main() {
    for text in ["hello world", "hello"] {
        let result = no_spaces(text);
        match &result {
            Cow::Owned(_) => print!("新做的："),
            Cow::Borrowed(_) => print!("借來的："),
        }
        println!("{}，長度 {}", result, result.len());
    }
}
```

（`contains` 檢查有沒有某個字，`replace` 產生一個替換過的新字串。）

`Cow` 是 clone on write（要改的時候才複製）的縮寫，定義大致是：

```rust,ignore
enum Cow<'a, B> {
    Borrowed(&'a B),
    Owned(/* B 的擁有版本 */),
}
```

`Cow<'a, str>` 的擁有版本是 `String`，`Cow<'a, [T]>` 的擁有版本是 `Vec<T>`。這個對應是由一個叫 `ToOwned` 的 `trait` 決定的，它用 associated type 記錄「擁有的版本是什麼型別」。

### 用起來就像 `&str`

`Cow` 有 `Deref`，所以不管裡面是哪一種，都能直接呼叫 `&str` 的方法，也能傳給需要 `&str` 的函數。大部分時候不必分辨它是借的還是自己的。

需要的時候，有兩個常用的方法：

```rust,editable
use std::borrow::Cow;

fn main() {
    let mut text: Cow<'_, str> = Cow::Borrowed("你好");

    text.to_mut().push('！'); // 要改了，這時候才複製
    println!("{}", text);

    let owned: String = text.into_owned(); // 我要自己擁有
    println!("{}", owned);
}
```

- `to_mut()`：我要修改。如果是借來的，就先複製一份，變成自己的。
- `into_owned()`：我要擁有它。已經是自己的就直接交出來。

### 把這一章串起來

`Cow<'a, B>` 可以當作這一章的總複習：它是泛型 `enum`，有生命週期參數，用 `trait` 和 associated type 決定擁有的型別，再用 `Deref` 讓使用起來很自然。如果你看得懂它的定義，標準庫的大部分型別，你都有辦法讀了。

## 重點整理

- `Cow` 是「借來的」或「擁有的」其中一種。
- 適合「大部分時候不用改，偶爾要產生新資料」的函數。
- 它有 `Deref`，可以直接當成借來的資料使用。
- `to_mut()` 在需要修改時才複製，`into_owned()` 取得擁有的版本。

恭喜你完成了第 5 章！🎉 這一章的內容非常多，如果覺得頭昏腦脹，完全正常。最重要的收穫是一種能力：看到 `fn f<'a, T: Display>(x: &'a T) -> Cow<'a, str>` 這樣的簽名時，不再覺得是亂碼，而是能一塊一塊拆開來讀。下一章會輕鬆一點，要學的是如何把「一段程式」當成值來傳遞。
