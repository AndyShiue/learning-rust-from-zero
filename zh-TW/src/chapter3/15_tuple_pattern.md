# tuple pattern

## 本集目標

用 `match` 一次檢查好幾個值。

## 正文

tuple 也可以寫成 pattern：

```rust,editable
fn main() {
    let point = (3, 0);

    match point {
        (0, 0) => println!("原點"),
        (x, 0) => println!("在 x 軸上，x = {}", x),
        (0, y) => println!("在 y 軸上，y = {}", y),
        (x, y) => println!("({}, {})", x, y),
    }
}
```

規則和前面完全相同：固定的值用來比對，變數用來接住。

### 臨時組一個 tuple 來比對

這是 tuple pattern 最實用的地方。需要同時看兩件事時，先把它們包成 tuple：

```rust,editable
fn main() {
    let is_member = true;
    let has_coupon = false;

    let discount = match (is_member, has_coupon) {
        (true, true) => 30,
        (true, false) => 10,
        (false, true) => 5,
        (false, false) => 0,
    };

    println!("折扣 {} 元", discount);
}
```

四種組合排得像一張表格，一眼就能看出有沒有漏。就算真的漏了，編譯器也會說。用巢狀的 `if` 寫，就沒這麼清楚。

### tuple `struct`

前面多寫型別名字就好：

```rust,editable
struct Color(u8, u8, u8);

fn main() {
    let c = Color(255, 0, 0);

    match c {
        Color(0, 0, 0) => println!("黑色"),
        Color(255, 0, 0) => println!("正紅色"),
        Color(r, g, b) => println!("紅 {} 綠 {} 藍 {}", r, g, b),
    }
}
```

## 重點整理

- tuple 可以用 `(a, b)` 這樣的 pattern 比對。
- 要同時看好幾個值時，可以臨時包成 tuple 再 `match`。
- tuple `struct` 的 pattern 前面要加型別名字。
