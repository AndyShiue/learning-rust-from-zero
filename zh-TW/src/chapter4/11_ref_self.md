# `self` vs `&self` vs `&mut self`

## 本集目標

替 method 選擇正確的接收方式。

## 正文

第 3 章的 method 都寫 `self`，呼叫一次，值就被用掉了。學會借用之後，終於可以修好它：

```rust,editable
struct Robot {
    name: String,
    battery: i32,
}

impl Robot {
    fn new(name: String) -> Self {
        Self { name, battery: 100 }
    }

    // 只是看
    fn is_tired(&self) -> bool {
        self.battery < 20
    }

    // 會改
    fn work(&mut self, hours: i32) {
        self.battery -= hours * 10;
    }

    // 拆掉，不再需要這台機器人
    fn dismantle(self) -> String {
        self.name
    }
}

fn main() {
    let mut robot = Robot::new(String::from("小鐵"));

    println!("累了嗎？{}", robot.is_tired()); // false
    robot.work(9);
    println!("累了嗎？{}", robot.is_tired()); // true

    let name = robot.dismantle();
    println!("再見了，{}", name);
    // robot.work(1); // 拿掉註解就會出錯：robot 已經被拆了
}
```

三種寫法，就是前面學過的三種傳遞方式：

| 寫法 | 意思 | 呼叫之後 |
|---|---|---|
| `&self` | 借來看 | 還能用，內容沒變 |
| `&mut self` | 借來改 | 還能用，內容可能變了 |
| `self` | 拿走所有權 | 不能再用 |

### 怎麼選？

照順序問自己：

1. 只需要讀資料？→ `&self`。這是最常見的。
2. 需要修改？→ `&mut self`。
3. 做完之後，這個值就沒有存在的必要了？→ `self`。

`dismantle` 把裡面的 `name` 搬出來交給你，機器人就不完整了，所以用 `self` 很合理。

### 呼叫時不用自己加 `&`

`robot.is_tired()` 沒有寫成 `(&robot).is_tired()`。Rust 會看方法要什麼，自動幫你借。

一般的參數就沒有這種待遇，該寫 `&` 還是要寫。

### 光看簽名就知道很多事

讀別人的程式時，可以只看這一行：

```rust,ignore
fn work(&mut self, hours: i32)
```

不必看內容，就知道它會改變自己、需要一個整數、沒有要給你什麼。`Clone` 的簽名是 `fn clone(&self) -> Self`，看得出它只借用原本的值，並且交回一個新的，所以可以對同一個值 `clone` 很多次。

一般的函數也是同樣的選擇：只讀用 `&T`，要改用 `&mut T`，要拿走用 `T`。

## 重點整理

- `&self` 借來讀，`&mut self` 借來改，`self` 拿走所有權。
- 優先順序是 `&self`、`&mut self`、`self`。
- 用 `.` 呼叫方法時，Rust 會自動加上需要的 `&` 或 `&mut`。
- 簽名本身就說明了函數會怎麼對待你的資料。
