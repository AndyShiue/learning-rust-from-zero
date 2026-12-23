# `RefCell<T>`

## 本集目標

把借用檢查延到執行的時候。

## 正文

`Cell` 只能整個拿出來、整個換掉。如果裡面是 `String` 或 `Vec`，只想加一個元素，就需要真的借到裡面的東西。`RefCell<T>` 可以：

```rust,editable
use std::cell::RefCell;

fn main() {
    let list = RefCell::new(vec![1, 2]);

    list.borrow_mut().push(3); // 借來改
    println!("{:?}", list.borrow()); // 借來看
}
```

- `borrow()`：像 `&`，借來看。
- `borrow_mut()`：像 `&mut`，借來改。

### 規則沒有消失

「很多人看，或一個人改」的規則仍然存在，只是檢查的時間變了。`RefCell` 裡面記著現在有幾個人在看、有沒有人在改，每次借用時才檢查。違反的話，程式會 panic：

```rust,should_panic
use std::cell::RefCell;

fn main() {
    let list = RefCell::new(vec![1, 2]);
    let reading = list.borrow();
    list.borrow_mut().push(3); // panic：還有人在看
    println!("{:?}", reading);
}
```

借用到什麼時候結束？`borrow()` 交給你的是一個小小的憑證，它**被清理**的時候才算歸還。所以用完最好趕快離開作用域，或用 `drop` 提早還。寫成一行 `list.borrow_mut().push(3);` 的話，那一行結束就還了。

| | 檢查時間 | 違反時 | 代價 |
|---|---|---|---|
| `&`、`&mut` | 編譯時期 | 不能編譯 | 沒有 |
| `RefCell` | 執行時期 | panic | 每次借用要檢查 |

所以能用一般的借用就用一般的。`RefCell` 適合「你知道不會衝突，但編譯器看不出來」的情況。

### `Rc<RefCell<T>>`：共用又能修改

`Rc` 可以共用但不能改，`RefCell` 可以在只有 `&` 時修改，合起來就是大家共用、大家都能改：

```rust,editable
use std::cell::RefCell;
use std::rc::Rc;

struct Person {
    name: String,
    wallet: Rc<RefCell<i32>>,
}

impl Person {
    fn spend(&self, amount: i32) {
        *self.wallet.borrow_mut() -= amount;
        println!("{} 花了 {}，剩下 {}", self.name, amount, self.wallet.borrow());
    }
}

fn main() {
    let wallet = Rc::new(RefCell::new(1000));
    let a = Person { name: String::from("小明"), wallet: Rc::clone(&wallet) };
    let b = Person { name: String::from("小華"), wallet: Rc::clone(&wallet) };

    a.spend(300); // 剩下 700
    b.spend(200); // 剩下 500
}
```

`*self.wallet.borrow_mut() -= amount` 從裡面往外拆就好：先用 `borrow_mut()` 借來改，再用 `*` 碰到裡面的數字，減掉 `amount`。`borrow()` 和 `borrow_mut()` 交給你的憑證都有第 30 集的 `Deref`，用起來就像參考，所以可以加 `*`、直接呼叫裡面的方法，也能印出來。

型別要從外往內讀：`Rc` 讓它可以有很多擁有者，`RefCell` 讓它可以修改，`i32` 是真正的資料。看到其他一層包一層的型別時，也可以這樣拆。

它很方便，但任何地方都可能改到同一份資料，程式會變得難以追蹤。需要大量使用時，通常值得重新想想資料該怎麼安排。

## 重點整理

- `RefCell<T>` 用 `borrow()` 和 `borrow_mut()` 借用裡面的值。
- 借用規則改在執行時期檢查，違反會 panic。
- `Rc<RefCell<T>>` 是「共用而且可以修改」。
- 優先使用一般的借用。
