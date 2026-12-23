# 手動實作閉包

## 本集目標

自己做一個閉包，了解它背後是什麼。

## 正文

閉包看起來很神奇，其實只是編譯器幫你寫了一個 `struct`。

```rust,editable
fn main() {
    let bonus = 10;
    let add_bonus = |score: i32| score + bonus;
    println!("{}", add_bonus(75));
}
```

不用閉包語法，做出一樣的東西：

```rust,editable
struct AddBonus<'a> {
    bonus: &'a i32, // 捕捉到的變數
}

impl<'a> AddBonus<'a> {
    fn call(&self, score: i32) -> i32 { // 閉包的內容
        score + *self.bonus
    }
}

fn main() {
    let bonus = 10;
    let add_bonus = AddBonus { bonus: &bonus };
    println!("{}", add_bonus.call(75));
}
```

對照一下：

| 閉包 | `struct` |
|---|---|
| 捕捉到的變數 | 欄位 |
| 參數和內容 | 方法 |
| `add_bonus(75)` | `add_bonus.call(75)` |

所以閉包是**資料加上一個方法**。編譯器替每個閉包產生一個專屬的 `struct`，沒有名字，我們也寫不出它的型別。

### 三種 `self`，三種閉包

既然是方法，就有 `&self`、`&mut self`、`self` 三種選擇。閉包也正好分成三種。

**只讀捕捉到的東西 → `&self`**，叫做 `Fn`。上面的 `AddBonus` 就是。可以呼叫很多次。

**會修改捕捉到的東西 → `&mut self`**，叫做 `FnMut`：

```rust,editable
struct CountUp<'a> {
    count: &'a mut i32,
}

impl<'a> CountUp<'a> {
    fn call_mut(&mut self) {
        *self.count += 1;
    }
}

fn main() {
    // 閉包的寫法
    let mut a = 0;
    let mut up = || a += 1;
    up();
    up();
    println!("{}", a); // 2

    // 自己做的
    let mut b = 0;
    let mut up = CountUp { count: &mut b };
    up.call_mut();
    up.call_mut();
    println!("{}", b); // 2
}
```

注意閉包要用 `let mut up` 才能呼叫，因為呼叫它會用到 `&mut self`。

**會用掉捕捉到的東西 → `self`**，叫做 `FnOnce`，只能呼叫一次：

```rust,editable
struct Finish {
    message: String,
}

impl Finish {
    fn call_once(self) -> String {
        self.message
    }
}

fn main() {
    let message = String::from("完成");
    let finish = || message; // 把 message 交出去
    println!("{}", finish());
    // finish(); // 不能再呼叫，message 已經交出去了

    let finish = Finish { message: String::from("完成") };
    println!("{}", finish.call_once());
}
```

### 閉包裡的 `return`

閉包的內容就是一個方法，所以在裡面寫 `return`，只會離開**閉包**，不會離開外面的函數。

## 重點整理

- 閉包是編譯器產生的 `struct`：捕捉的變數是欄位，內容是方法。
- 只讀是 `Fn`（`&self`），會修改是 `FnMut`（`&mut self`），會用掉是 `FnOnce`（`self`）。
- 閉包裡的 `return` 只離開閉包。
