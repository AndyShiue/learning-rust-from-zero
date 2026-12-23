# method

## 本集目標

寫出可以用 `.` 呼叫、對某個值做事的函數。

## 正文

`Robot::new()` 是在還沒有機器人的時候呼叫的。如果已經有一台，想問它「離原點多遠？」，就用 **method**（方法）：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn new() -> Robot {
        Robot { x: 0, y: 0, battery: 100 }
    }

    fn walk(self, dx: i32, dy: i32) -> Robot {
        Robot {
            x: self.x + dx,
            y: self.y + dy,
            battery: self.battery - 1,
        }
    }

    fn is_home(self) -> bool {
        self.x == 0 && self.y == 0
    }
}

fn main() {
    let robot = Robot::new();
    let robot = robot.walk(3, 2);
    let robot = robot.walk(-3, -2);
    println!("回到原點了嗎？{}", robot.is_home()); // true
}
```

和上一集的差別在第一個參數 `self`。它代表「**呼叫這個方法的那個值**」。

`robot.walk(3, 2)` 會把 `.` 前面的 `robot` 放進 `self`，3 放進 `dx`，2 放進 `dy`。所以定義有三個參數，括號裡只要給兩個。

### `::` 還是 `.`？

| | associated function | method |
|---|---|---|
| 第一個參數 | 不是 `self` | 是 `self` |
| 呼叫方式 | `Robot::new()` | `robot.is_home()` |
| 用途 | 和型別有關，還不需要一個值 | 對某個值做事 |

其實你早就用過 method 了：`input.trim()` 就是。

### `self` 會把值用掉

這一章的 method 都寫 `self`，它有個特點：呼叫過後，原本的變數就**不能再用了**。`robot.is_home()` 之後再寫一次 `robot.is_home()`，會編譯失敗。

所以上面的 `walk` 會交回一台新的機器人，再用 shadowing 接住。至於為什麼會被用掉、怎麼寫才不會，是整個第 4 章的主題，第 4 章第 11 集會給答案。

## 重點整理

- 第一個參數是 `self` 的函數叫 method，用 `值.方法()` 呼叫。
- `.` 前面的值會自動成為 `self`，不用寫在括號裡。
- 用 `self` 的 method 會把值用掉，呼叫後原本的變數不能再用。
