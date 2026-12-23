# 大寫 `Self`

## 本集目標

在 `impl` 裡用 `Self` 代替型別的名字。

## 正文

上一集的 `impl Robot` 裡，`Robot` 這個名字一直重複。在 `impl` 裡面，可以用大寫開頭的 `Self` 代替：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn new() -> Self {
        Self { x: 0, y: 0, battery: 100 }
    }

    fn recharge(self) -> Self {
        Self { x: self.x, y: self.y, battery: 100 }
    }
}

fn main() {
    let robot = Robot { x: 2, y: 5, battery: 13 };
    let robot = robot.recharge();
    println!("({}, {}) 電量 {}", robot.x, robot.y, robot.battery);
    println!("{}", Robot::new().battery);
}
```

在 `impl Robot` 裡，`Self` 就是 `Robot`。型別名字很長，或之後要改名時，這樣寫比較省事。

別把兩個搞混：

- `Self`（大寫）是**型別**，這裡就是 `Robot`。
- `self`（小寫）是**值**，也就是呼叫方法的那一台機器人。

`fn recharge(self) -> Self` 可以讀成：「拿到一台機器人，交回一台同型別的。」

## 重點整理

- 在 `impl` 裡，`Self` 代表正在實作的那個型別。
- `Self` 是型別，`self` 是值。
