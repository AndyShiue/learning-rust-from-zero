# DST 簡介

## 本集目標

了解為什麼 `str` 前面總是有 `&`，以及 `?Sized` 是什麼。

## 正文

> 補充第 5 章。這一集比較抽象，第一次看不懂沒關係。

### 有些型別的大小不固定

變數放在 stack 上，所以編譯時期就要知道它佔多大。`i32` 是 4 個 bytes，`[i32; 3]` 是 12 個。

但 `str` 是「一段字串」，可能 5 個 bytes，也可能 5 萬個。`[i32]` 是「一排整數」，沒說有幾個。這種編譯時期不知道大小的型別，叫做 **DST**（dynamically sized type，動態大小型別）。

```rust,compile_fail
fn main() {
    let s: str = *"hello"; // 錯誤：不知道要留多大的空間
}
```

所以它們不能直接放進變數，只能放在某種參考或指標的後面：`&str`、`&[i32]`、`Box<str>`、`Rc<[i32]>`。

### 參考裡面多帶了長度

`&str` 的大小是固定的，因為它只記錄「從哪裡開始」和「有多長」，和實際的字串有多長無關：

```rust,editable
fn main() {
    println!("{}", size_of::<&i32>());      // 8，只有位置
    println!("{}", size_of::<&[i32; 3]>()); // 8，長度已經在型別裡了
    println!("{}", size_of::<&[i32]>());    // 16，位置加長度
    println!("{}", size_of::<&str>());      // 16
}
```

（`size_of` 可以查型別的大小。這是在 64 位元電腦上的結果。）

多帶了資訊的指標，叫做**胖指標**（fat pointer）。

### `Sized` 與 `?Sized`

「編譯時期知道大小」這件事，用一個 `trait` 表示，叫 `Sized`。編譯器會自動幫你加上，不用自己實作。

泛型的 `T` 其實都偷偷帶著這個條件：

```rust,ignore
fn show<T>(x: T)
// 等於
fn show<T: Sized>(x: T)
```

這很合理，因為要把 `x` 放進參數，當然要知道大小。可是如果參數是 `&T`，就沒有這個必要了。這時候可以用 `?Sized` **拿掉**這個條件：

```rust,editable
use std::fmt::Display;

fn show<T: Display + ?Sized>(x: &T) {
    println!("{}", x);
}

fn main() {
    show(&5);
    show("你好"); // T 是 str
}
```

`?Sized` 讀作「可能有 `Sized`，也可能沒有」。平常的 bound 是增加要求，它是唯一一個**放寬**要求的。把 `+ ?Sized` 刪掉再跑，`show("你好")` 就不能編譯了。

### 回頭看以前的定義

第 5 章有些定義是簡化過的，真正的版本都多了 `?Sized`：

```rust,ignore
trait Deref {
    type Target: ?Sized;
    fn deref(&self) -> &Self::Target;
}

enum Cow<'a, B: ToOwned + ?Sized> {
    Borrowed(&'a B),
    Owned(B::Owned),
}
```

associated type 也預設要有 `Sized`。`String` 的 `Target` 是 `str`，是一個 DST，所以要放寬。`Cow<'a, str>` 也是一樣的道理。它們都把 DST 放在 `&` 的後面，所以沒有問題。

`trait` 裡的 `Self` 則剛好相反，預設**沒有** `Sized`，所以可以替 `str` 實作 `trait`。只有像 `Clone` 這種要直接回傳 `Self` 的，才會寫 `trait Clone: Sized`。

### 為什麼 `&mut str` 很少見

`&mut [i32]` 很好用，可以修改每一格。`&mut str` 卻幾乎沒有用處：字串裡每個字佔的 bytes 不一樣，把一個字換成另一個，長度可能就變了，但切片不能改變長度。所以要修改字串，都用 `String`。

## 重點整理

- `str` 和 `[T]` 是 DST，編譯時期不知道大小，只能放在 `&`、`Box` 等指標後面。
- 指向它們的指標會多帶長度，叫做胖指標。
- 泛型的 `T` 預設要有 `Sized`，`?Sized` 可以放寬。
