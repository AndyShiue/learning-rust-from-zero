# `PhantomData` 與 `PhantomPinned`

## 本集目標

使用不佔空間的欄位，告訴編譯器額外的資訊。

> 本集補充第 5 章的泛型、第 10 章的 `Send` / `Sync` 和第 12 章的 `Pin`。

## 正文

### 沒有用到的泛型參數

使用者和文章都用數字當編號，很容易搞混。我們想做出不同的型別：

```rust,compile_fail
struct Id<T> { // 錯誤：T 沒有被用到
    value: u64,
}

fn main() {}
```

`T` 只是一個標籤，不需要真的存一個 `T`。但編譯器不接受沒有用到的泛型參數，因為它不知道該怎麼對待 `T`，例如上一集的 variance 就無法決定。

這時候放一個 `PhantomData<T>` 進去：

```rust,editable
use std::marker::PhantomData;

struct User;
struct Article;

struct Id<T> {
    value: u64,
    kind: PhantomData<T>,
}

impl<T> Id<T> {
    fn new(value: u64) -> Self {
        Self { value, kind: PhantomData }
    }
}

fn show_user(id: Id<User>) {
    println!("使用者 {}", id.value);
}

fn main() {
    show_user(Id::new(7));

    let article: Id<Article> = Id::new(7);
    println!("文章 {}", article.value);
    // show_user(article); // 型別不同，編譯錯誤

    println!("佔用 {} 個 bytes", size_of::<Id<User>>()); // 和 u64 一樣是 8
}
```

phantom 是幽靈的意思。`PhantomData<T>` 對編譯器說：「**請當作我裡面有一個 `T`**」。它完全不佔空間，只存在於編譯的時候。

### 影響 `Send` 和 `Sync`

「當作有一個 `T`」也包括了 `Send` 和 `Sync`。所以可以用它來**禁止**某個型別跨執行緒。

第 12 章第 12 集的 executor 就有這個需要。`spawn` 會記住目前的執行緒，之後叫醒的就是這一條，而 `block_on` 是讓目前的執行緒睡覺。如果先 `spawn`，再把 executor 搬到別條執行緒去 `block_on`，叫醒的就是錯的人，可能會永遠睡下去。但它的欄位全部都是 `Send`，編譯器不會阻止。

加上一個幽靈欄位就行了（這是簡化過的版本）：

```rust,compile_fail
use std::marker::PhantomData;
use std::rc::Rc;
use std::thread::{self, Thread};

struct Executor {
    thread: Thread,
    _local: PhantomData<Rc<()>>, // 當作有一個 Rc
}

fn main() {
    let executor = Executor { thread: thread::current(), _local: PhantomData };
    thread::spawn(move || {
        let executor = executor; // 錯誤：不是 Send
        executor.thread.unpark();
    });
}
```

`Rc` 不是 `Send` 也不是 `Sync`，所以 `Executor` 也不是了。從此搬到別條執行緒就會編譯失敗。

### `PhantomPinned`

第 12 章第 18 集說過，所有欄位都是 `Unpin`，整個型別就自動是 `Unpin`。如果你用 `unsafe` 寫了一個會指向自己的型別，它不能搬動，就要取消這個自動加上的標記。方法是放一個 `PhantomPinned`：

```rust,compile_fail
use std::marker::PhantomPinned;

struct SelfPointing {
    data: String,
    _pin: PhantomPinned,
}

fn check<T: Unpin>(_: T) {}

fn main() {
    check(SelfPointing { data: String::from("hi"), _pin: PhantomPinned }); // 錯誤
}
```

它只是一個標記，**並沒有真的把值固定住**。固定之前，值還是可以自由地搬動。要固定的話，一樣要用 `Box::pin` 或 `pin!`。

## 重點整理

- `PhantomData<T>` 讓編譯器當作裡面有一個 `T`，不佔任何空間。
- 可以用來做型別的標籤，也會影響 variance、`Send` 和 `Sync`。
- `PhantomPinned` 讓型別不會自動成為 `Unpin`。
