# field shorthand

## 本集目標

欄位和變數同名時，少寫一次。

## 正文

前面的 `at` 寫過這樣的東西：

```rust,ignore
Robot { x: x, y: y, battery: 100 }
```

冒號左邊的 `x` 是**欄位的名字**，右邊的 `x` 是**變數**。兩個剛好一樣時，寫一次就好：

```rust,editable
struct Robot {
    x: i32,
    y: i32,
    battery: i32,
}

impl Robot {
    fn at(x: i32, y: i32) -> Self {
        Self { x, y, battery: 100 }
    }
}

fn main() {
    let robot = Robot::at(3, 7);
    println!("({}, {})，電量 {}", robot.x, robot.y, robot.battery);
}
```

`Self { x, y, battery: 100 }` 的意思是：`x` 欄位用變數 `x` 的值，`y` 欄位用變數 `y` 的值，`battery` 是 100。

這叫 **field shorthand**，非常常見。因為有它，大家寫 `new` 的時候，都會故意讓參數和欄位同名。

看的是**名字**，不是順序。`Self { y, x, battery: 100 }` 也一樣正確。

## 重點整理

- 變數和欄位同名時，`欄位: 變數` 可以簡寫成 `欄位`。
- 對應靠的是名字，和順序無關。
