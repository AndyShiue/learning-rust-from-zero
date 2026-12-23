# `struct`（named fields）

## 本集目標

把相關的資料組成一個自己的型別，並替每個部分取名字。

## 正文

一台機器人有 x 座標、y 座標和電量。可以用 tuple 存：

```rust,editable
fn main() {
    let robot = (3, 7, 80);
    println!("電量：{}", robot.2);
}
```

但過一陣子回來看，誰記得 `.2` 是電量？不小心寫成 `.1`，編譯器也不會發現。

### 定義一個 `struct`

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn main() {
    let robot = Robot { x: 3, y: 7, battery: 80 };
    println!("位置：({}, {})", robot.x, robot.y);
    println!("電量：{}", robot.battery);
}
```

這裡有兩件事要分清楚：

- 上面的 `struct Robot { ... }` 是**定義型別**，像一張空白的表格，說明一台機器人有哪些資料、各是什麼型別。這些資料叫做**欄位**（field）。
- `main` 裡的 `Robot { x: 3, ... }` 是**建立一個值**，也就是把表格填好。

同一個型別可以建立很多個值，就像同一張表格可以印很多份。取出欄位用 `.欄位名`。

### `Robot` 也是一種型別

它和 `i32` 地位相同，可以當參數、當回傳值：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

fn print_robot(robot: Robot) {
    println!("({}, {})，電量 {}", robot.x, robot.y, robot.battery);
}

fn main() {
    let mut robot = Robot { x: 0, y: 0, battery: 100 };
    robot.x = 5;
    robot.battery -= 10;
    print_robot(robot);
}
```

要修改欄位，變數得是 `let mut`。

### 小細節

- 型別的名字習慣用**大駝峰**：每個單字開頭大寫，不加底線，例如 `CleaningRobot`。
- 定義通常放在 `main` 外面，前後順序沒有關係。
- 最後一個欄位後面的逗號可有可無，習慣上會加，之後要新增欄位比較方便。陣列的值、函數的參數排成很多行時，最後也可以多一個逗號。

## 重點整理

- `struct 名字 { 欄位: 型別, ... }` 定義一個新型別。
- `名字 { 欄位: 值, ... }` 建立一個值，`.欄位` 取出資料。
- 自己定義的型別和內建型別一樣，可以當參數和回傳值。
- 欄位有名字，比 tuple 的 `.0`、`.1` 好讀，也不容易搞錯。
