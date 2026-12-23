# `Clone`

## 本集目標

真的需要兩份資料時，明確地複製一份。

## 正文

```rust,editable
fn main() {
    let a = String::from("購物清單");
    let b = a.clone();
    println!("{}", a);
    println!("{}", b);
}
```

這次兩個都能用。`.clone()` 不是多打一把鑰匙，而是**去租一個新的保險箱，把內容抄一份放進去**，再給你一個新的鑰匙圈：

```ignore
a ---> heap 上的「購物清單」
b ---> heap 上的另一份「購物清單」
```

各有各的保險箱，也就各退各的，互不影響。改了 `b`，`a` 不會跟著變。

### 讓自己的型別可以 `clone`

`.clone()` 來自 `Clone` 這個 `trait`。用 `derive` 就能加上：

```rust,editable
#[derive(Debug, Clone)]
struct Robot {
    name: String,
    battery: i32,
}

fn main() {
    let first = Robot { name: String::from("小鐵"), battery: 100 };
    let mut second = first.clone();
    second.name.push_str("二號");

    println!("{:?}", first);
    println!("{:?}", second);
}
```

自動產生的做法是**對每個欄位各自呼叫 `.clone()`**，再組成新的值。所以每個欄位的型別也都要有 `Clone`。

tuple 和陣列也是同樣的道理：裡面的每個值都能 `clone`，整個就能 `clone`。上一集的 `Debug` 和 `PartialEq` 也一樣。

### 為什麼要自己寫出來？

有些語言會在 `b = a` 時自動複製整份資料。如果那是一本一百萬字的小說，一個小小的等號就要花很多時間，而且看不出來。Rust 把 `.clone()` 留給你寫，讀程式時看到它，就知道這裡可能不便宜。

剛開始學的時候，常會為了讓程式通過編譯而到處加 `.clone()`。這沒有錯，程式會是正確的，只是可能做了白工。很多時候其實只是想讓別人**看一下**資料，之後會學到更適合的做法。

### `clone` 真正的意思

更精確地說，`clone` 的意思是：**弄一個跟原本一樣好用的新鑰匙圈，並確保這樣做不會出問題**。租新的保險箱是最常見的做法，但不是唯一一種。到了第 5 章，會遇到用別的方法確保安全的型別。

## 重點整理

- `.clone()` 產生一個獨立的新值，原本的變數可以繼續用。
- `String` 的 `clone` 會在 heap 上複製一份內容。
- `#[derive(Clone)]` 會對每個欄位各自呼叫 `.clone()`。
- 複製可能很花時間，所以 Rust 要你明確寫出來。
