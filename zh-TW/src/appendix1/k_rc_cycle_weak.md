# `Rc` 迴圈與 `Weak`

## 本集目標

了解互相指來指去的 `Rc` 為什麼不會被清理，以及怎麼避免。

## 正文

> 補充第 5 章。

### 誰也不放手

`Rc` 的規則是：最後一個擁有者離開，才清理資料。如果甲擁有乙，乙也擁有甲呢？

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

struct Person {
    name: String,
    friend: RefCell<Option<Rc<Person>>>,
}

impl Drop for Person {
    fn drop(&mut self) {
        println!("清理{}", self.name);
    }
}

fn main() {
    let a = Rc::new(Person { name: String::from("甲"), friend: RefCell::new(None) });
    let b = Rc::new(Person { name: String::from("乙"), friend: RefCell::new(None) });

    *a.friend.borrow_mut() = Some(Rc::clone(&b));
    *b.friend.borrow_mut() = Some(Rc::clone(&a));

    println!("甲有 {} 個擁有者", Rc::strong_count(&a)); // 2
    println!("main 結束");
}
```

執行之後，不會看到「清理甲」或「清理乙」。`main` 結束時，變數 `a` 和 `b` 不見了，但兩個人手上還握著對方，計數都還有 1，於是誰也不會被清理。

這叫做**參考迴圈**（reference cycle），沒有被清理的記憶體叫做**記憶體洩漏**。它不會讓程式出錯，但如果一直發生，記憶體會越用越多。把其中一行 `borrow_mut` 刪掉，兩個就都會被清理。

### `Weak`：知道在哪裡，但不擁有

解決的方法是，讓其中一個方向「不算擁有者」。`Weak` 就是這種參考：

```rust,editable
use std::rc::{Rc, Weak};

fn main() {
    let a = Rc::new(String::from("資料"));
    let w: Weak<String> = Rc::downgrade(&a);

    println!("擁有者有 {} 個", Rc::strong_count(&a)); // 1，w 不算

    if let Some(data) = w.upgrade() {
        println!("還在：{}", data);
    }

    drop(a);
    println!("{:?}", w.upgrade()); // None，已經清理了
}
```

- `Rc::downgrade(&a)`：從 `Rc` 產生一個 `Weak`。
- `w.upgrade()`：要用的時候，試著換回 `Rc`。資料可能已經不在了，所以回傳 `Option`。換回來的 `Rc` 也算一個擁有者，所以你正在用的時候，資料不會突然消失；用完放手，計數就減回去。

用鑰匙來比喻：`Rc` 是鑰匙，還有人拿著鑰匙，房子就不會拆。`Weak` 只是一張寫了地址的紙條，想進去時得先去問問看房子還在不在。

### 決定誰擁有誰

最常見的例子是樹狀的資料。資料夾擁有裡面的檔案，而檔案也想知道自己在哪個資料夾：

```rust,editable
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Folder {
    name: String,
    files: RefCell<Vec<Rc<File>>>, // 擁有
}

struct File {
    name: String,
    parent: Weak<Folder>, // 只是知道
}

impl Drop for Folder {
    fn drop(&mut self) {
        println!("清理資料夾{}", self.name);
    }
}

impl Drop for File {
    fn drop(&mut self) {
        println!("清理檔案{}", self.name);
    }
}

fn main() {
    let folder = Rc::new(Folder { name: String::from("照片"), files: RefCell::new(vec![]) });
    let file = Rc::new(File { name: String::from("貓"), parent: Rc::downgrade(&folder) });
    folder.files.borrow_mut().push(Rc::clone(&file));

    if let Some(p) = file.parent.upgrade() {
        println!("{}在{}裡面", file.name, p.name);
    }
}
```

原則是：**往下用 `Rc`，往上用 `Weak`**。只要「擁有」的方向不繞成一圈，就都會被清理。每一節都認識前後鄰居的串列也是這樣做：往後用 `Rc`，往前用 `Weak`。

設計時先問：「甲不見的時候，乙應該跟著不見嗎？」是的話，甲擁有乙。反過來那個方向，就用 `Weak`。

## 重點整理

- 互相擁有的 `Rc` 會形成迴圈，永遠不會被清理。
- `Weak` 不算擁有者，用 `Rc::downgrade` 建立。
- `upgrade()` 回傳 `Option<Rc<T>>`，因為資料可能已經不在了。
- 上層擁有下層用 `Rc`，下層指回上層用 `Weak`。
