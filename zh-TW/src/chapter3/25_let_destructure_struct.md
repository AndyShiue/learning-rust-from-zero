# `let` 解構 `struct`

## 本集目標

在 `let` 裡把 `struct` 拆開。

## 正文

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };

    let Robot { x, y, battery } = robot;
    println!("({}, {})，電量 {}", x, y, battery);
}
```

一行就建立了三個變數。寫法和 `match` 裡的 pattern 完全一樣，所以學過的都能用：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

struct Color(u8, u8, u8);

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };
    let Robot { battery: power, .. } = robot; // 換名字，忽略其他欄位
    println!("{}", power);

    let Color(red, _, _) = Color(255, 165, 0);
    println!("{}", red);
}
```

只需要一個欄位的時候，`let power = robot.battery;` 就夠了。解構適合要用到好幾個欄位，又不想一直寫 `robot.` 的情況。

## 重點整理

- `let 型別 { 欄位, ... } = 值;` 把 `struct` 拆成變數。
- 可以換名字，也可以用 `..` 忽略其他欄位。
- tuple `struct` 寫成 `let Color(r, g, b) = 值;`。
