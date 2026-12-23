# `Drop`

## 本集目標

了解值被清理時發生什麼事，以及如何加上自己的動作。

## 正文

接下來幾集會介紹各種**智慧指標**，它們用不同的方式管理保險箱。在那之前，先看清楚保險箱是怎麼退租的。

### 清理時順便做點事

`Drop` 這個 `trait` 讓你在值被清理的時候執行程式碼：

```rust,editable
struct Door {
    name: String,
}

impl Drop for Door {
    fn drop(&mut self) {
        println!("關上{}", self.name);
    }
}

fn main() {
    let _front = Door { name: String::from("前門") };
    let _back = Door { name: String::from("後門") };
    println!("進屋了");
}
```

沒有人呼叫 `drop`，但離開 `main` 時，兩扇門都會關上。而且**後建立的先清理**：先關後門，再關前門。這是因為後面的東西可能借用了前面的，要先收掉。

`String` 和 `Vec` 就是靠 `Drop` 歸還 heap 上的空間。不只是記憶體，檔案的關閉、網路連線的中斷，也都用這種方式自動處理。這樣就算函數有好幾個 `return`，或中途用 `?` 離開，也不會忘記。

### 裡面的東西也會跟著清理

清理一個 `struct` 時，Rust 會先執行它自己的 `Drop`（如果有的話），然後依序清理每個欄位。所以包含 `String` 的 `struct`，不必自己寫任何東西，裡面的文字也會歸還。

### 提早清理：`drop(值)`

```rust,editable
struct Door {
    name: String,
}

impl Drop for Door {
    fn drop(&mut self) {
        println!("關上{}", self.name);
    }
}

fn main() {
    let door = Door { name: String::from("冰箱") };
    println!("拿出牛奶");
    drop(door);
    println!("慢慢喝");
}
```

`drop(door)` 是一個普通的函數，在 prelude 裡。它做的事情簡單得有趣：

```rust,ignore
fn drop<T>(_x: T) {}
```

收下所有權，然後什麼都不做。函數結束，`_x` 離開作用域，值就清理掉了。

不能直接寫 `door.drop()`。那樣只會執行清理動作，但 `door` 還在，離開作用域時又會再清理一次。Rust 不允許這樣呼叫。

### 有 `Drop` 就不能拆開

型別實作了 `Drop` 之後，不能把某個欄位單獨 move 出去，因為清理時還需要完整的 `self`。可以借用欄位，或把整個值 move 走。

## 重點整理

- 實作 `Drop` 的 `drop` 方法，可以在值被清理時執行程式碼。
- 清理的順序和建立的順序相反；欄位會自動跟著清理。
- 用 `drop(值)` 提早清理，不能自己呼叫 `.drop()` 方法。
- 有 `Drop` 的型別，不能把欄位單獨搬走。
