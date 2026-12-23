# variance

## 本集目標

理解為什麼有些生命週期可以縮短，有些不行。

> 本集補充第 5 章的生命週期。

## 正文

活得久的參考，可以當成活得短的來用：

```rust,ignore
&'static str → &'短 str // 可以
```

這種「可以當成另一種來用」的關係，叫做 **subtype**（子型別）：`&'static str` 是 `&'短 str` 的 subtype。這只是編譯時期的檢查，執行時不會真的做任何轉換。

那麼把它放進別的型別呢？`Vec<&'static str>` 可以當成 `Vec<&'短 str>` 嗎？`&mut &'static str` 呢？答案不一定。研究這件事的規則，就叫做 **variance**。

### 可以跟著縮短：covariant

`&T`、`Box<T>`、`Vec<T>`、`Option<T>` 都可以：

```rust,editable
fn show<'a>(words: Vec<&'a str>, last: &'a str) {
    println!("{:?} {}", words, last);
}

fn main() {
    let words: Vec<&'static str> = vec!["一", "二"];
    let last = String::from("三");
    show(words, &last); // Vec<&'static str> 當成比較短的來用
}
```

裡面的能縮短，整個就能縮短，方向一樣，叫做 **covariant**（協變）。

### 完全不能變：invariant

`&mut T` 裡面的 `T` 就不行：

```rust,compile_fail
fn replace<'a>(slot: &mut &'a str, new: &'a str) {
    *slot = new;
}

fn main() {
    let mut word: &'static str = "一直都在";
    {
        let temp = String::from("馬上就消失");
        replace(&mut word, &temp); // 錯誤
    }
    println!("{}", word);
}
```

`replace` 自己沒有問題。問題出在呼叫的時候。如果允許把 `&mut &'static str` 當成 `&mut &'短 str`，函數就會把 `temp` 的參考放進 `word`。大括號結束之後，`temp` 消失了，`word` 卻還以為自己是 `&'static str`，變成懸垂的參考。

`&T` 只能讀，讀到的東西比你需要的活得久，沒有任何壞處。`&mut T` 還能**寫入**，可能放進一個活得不夠久的東西。所以能寫入的地方，裡面的型別必須**剛好一樣**，叫做 **invariant**（不變）。

`Cell<T>`、`RefCell<T>`、`Mutex<T>` 也是，因為只要有 `&` 就能修改裡面的值。

### 方向相反：contravariant

函數的**參數**剛好反過來：

```rust,editable
fn print_any(text: &str) {
    println!("{}", text);
}

fn main() {
    let f: fn(&'static str) = print_any;
    f("hello");
}
```

`print_any` 能處理任何 `&str`，要求很低。需要「能處理 `&'static str` 的函數」時，當然可以用它。反過來，只能處理 `&'static str` 的函數，不能拿去處理一個短暫的 `&str`。

參數的要求越少，函數就越好用，方向和平常相反，所以叫做 **contravariant**（逆變）。函數的**回傳值**則是 covariant。

### 整理

| 型別 | 裡面的 `T` |
|---|---|
| `&'a T`、`Box<T>`、`Vec<T>`、`Option<T>`、`*const T` | covariant，可以縮短 |
| `&'a mut T`、`Cell<T>`、`RefCell<T>`、`Mutex<T>`、`*mut T` | invariant，不能變 |
| `fn(T) -> U` | 對 `T` 是 contravariant，對 `U` 是 covariant |

`&'a T` 和 `&'a mut T` 外面的 `'a`，都可以縮短。

這些不需要背。如果編譯器說兩個生命週期不相符，而你覺得明明應該可以縮短，就先看看外面有沒有包著 `&mut` 或 `Cell`。

## 重點整理

- variance 說明型別放進另一個型別之後，生命週期還能不能縮短。
- 只能讀的是 covariant，能寫入的是 invariant。
- 函數的參數是 contravariant。
