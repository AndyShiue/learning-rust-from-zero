# `dyn` compatibility

## 本集目標

了解為什麼有些 `trait` 不能寫成 `dyn`。

## 正文

不是每個 `trait` 都能放在 `dyn` 後面。例如：

```rust,compile_fail
trait Shape {
    fn same_as(&self, other: &Self) -> bool;
}

fn check(a: &dyn Shape) {} // 錯誤：Shape 不能用 dyn

fn main() {}
```

可以用 `dyn` 的 `trait`，稱為 **dyn compatible**。（舊的文件會寫成 object safe。）

規則看起來很瑣碎，但只要抓住一個想法：**`dyn` 已經忘記實際的型別了，如果某個方法一定要知道型別才能呼叫，就不行。**

### 參數裡有 `Self`

```rust,ignore
fn same_as(&self, other: &Self) -> bool;
```

`Self` 是「同一種型別」。假設可以用 `dyn Shape` 呼叫，`self` 裡面可能是圓形，`other` 裡面可能是方形。圓形的 `same_as` 只會和圓形比較，卻收到一個方形，這樣就亂掉了。編譯器沒辦法確認兩個是同一種，所以不允許。

`==` 用的 `PartialEq` 就是這種 `trait`。

### 直接回傳 `Self`

```rust,ignore
fn copy(&self) -> Self;
```

呼叫的人不知道會拿到什麼型別，也不知道要留多大的空間。`Clone` 就是這種，所以沒有 `dyn Clone`。

如果是寫好的 associated type，例如 `Iterator` 的 `Option<Self::Item>`，則沒有問題，因為 `dyn Iterator<Item = i32>` 已經說清楚 `Item` 是什麼。

### 泛型方法

```rust,ignore
fn save<W: Write>(&self, writer: W);
```

泛型方法會依照型別產生很多份，vtable 沒辦法把無限多種可能都列進去。這種情況可以把參數改成 `&mut dyn Write`。

### 沒有 `self` 的函數

```rust,ignore
fn create() -> i32;
```

沒有 `self`，就不知道要查誰的表格。

### 整個 `trait` 要求 `Sized`

`Clone` 還有另一個問題。附錄一提過，它的定義是 `trait Clone: Sized`，要求實作的型別必須有固定的大小，但 `dyn` 就是沒有固定的大小，兩者互相矛盾。

另外，`trait` 裡如果有 associated `const`（第 5 集），也不能用 `dyn`。每個型別的值都不同，而我們已經不知道是哪個型別了。

### 讓一個方法退出

如果只有少數方法有問題，可以加上 `where Self: Sized`，意思是「這個方法不給 `dyn` 用」：

```rust,editable
trait Shape {
    fn area(&self) -> f64;

    fn bigger(self, other: Self) -> Self
    where
        Self: Sized,
    {
        if self.area() >= other.area() { self } else { other }
    }
}

struct Square(f64);

impl Shape for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

fn main() {
    let s: Box<dyn Shape> = Box::new(Square(2.0));
    println!("{}", s.area()); // 可以

    let big = Square(1.0).bigger(Square(3.0)); // 知道實際型別時可以用
    println!("{}", big.area());
}
```

`Iterator` 就是這樣設計的。`map`、`filter` 等方法都有 `where Self: Sized`，而最重要的 `next` 沒有，所以可以寫 `Box<dyn Iterator<Item = i32>>`。

### 自己設計的時候

如果你的 `trait` 打算給別人當作 `dyn` 使用，就讓方法保持單純：收 `&self` 或 `&mut self`，其他都用具體的型別。編譯器會檢查，不用背規則。

## 重點整理

- `dyn` 忘記了實際型別，需要知道型別的方法就不能用。
- 常見的問題：參數有 `Self`、直接回傳 `Self`、泛型方法、沒有 `self`。
- 加上 `where Self: Sized`，可以只讓那個方法退出。
