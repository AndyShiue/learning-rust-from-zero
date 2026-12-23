# `String`

## 本集目標

認識第一個把資料放在 heap 上的型別。

## 正文

用雙引號寫的字串是 `&str`。它的內容在寫程式時就固定了，不能變長，也不能改。

需要在執行時期產生或修改字串，就用 `String`：

```rust,editable
fn main() {
    let mut s = String::from("牛奶");
    s.push_str("、雞蛋");
    s.push('。');
    println!("{}", s); // 牛奶、雞蛋。
}
```

- `String::from("牛奶")`：把字串的內容放到 heap 上，建立一個 `String`。
- `push_str(...)`：在後面接上另一個字串。
- `push(...)`：在後面接上一個 `char`。

要修改它，變數就得是 `let mut`。

### 它在記憶體裡的樣子

```ignore
s
|-- 位置 ---> heap 上的「牛奶、雞蛋。」
|-- 長度：18
+-- 容量：24
```

`String` 本身只是 stack 上的三個數字：內容在哪裡、有多長、那塊空間最多裝得下多少（實際的容量由 Rust 決定，不一定是 24）。字串的內容放在 heap 上。中文字和全形標點各佔 3 個 bytes，6 個就是 18。

接上更多字串時，如果空間不夠，`String` 會去要一塊更大的，把內容搬過去，再歸還舊的。這些事它都會自己處理。先記住「**變長的時候可能會搬家**」，後面會用到。

### `format!`：把值組成字串

`format!` 的用法和 `println!` 一樣，只是不印出來，而是給你一個 `String`：

```rust,editable
fn main() {
    let name = "小明";
    let score = 95;
    let message = format!("{} 考了 {} 分", name, score);
    println!("{}", message);
}
```

### 誰負責歸還？

`String` 的擁有者。變數離開作用域時，它在 heap 上的空間就會自動歸還：

```rust,editable
fn main() {
    {
        let s = String::from("暫時的文字");
        println!("{}", s);
    } // s 離開作用域，heap 上的空間在這裡歸還
    println!("繼續做別的事");
}
```

## 重點整理

- `String` 是可以變長、可以修改的字串，內容放在 heap 上。
- 用 `String::from("...")` 建立，`push_str` 接字串，`push` 接一個 `char`。
- `format!` 和 `println!` 寫法相同，但會回傳 `String`。
- 空間不夠時，`String` 會自動換到更大的地方。
- 擁有者離開作用域時，heap 上的空間會自動歸還。
