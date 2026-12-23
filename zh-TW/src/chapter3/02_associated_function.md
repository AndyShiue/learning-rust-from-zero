# associated function

## 本集目標

把函數放到型別底下，並用 `::` 呼叫。

## 正文

新的機器人一定從原點出發，而且充滿電。每次都寫 `Robot { x: 0, y: 0, battery: 100 }` 有點煩，可以寫成函數。這個函數和 `Robot` 關係密切，Rust 讓你把它放到 `Robot` 底下：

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

    fn at(x: i32, y: i32) -> Robot {
        Robot { x: x, y: y, battery: 100 }
    }
}

fn main() {
    let a = Robot::new();
    let b = Robot::at(3, 7);
    println!("({}, {}) 和 ({}, {})", a.x, a.y, b.x, b.y);
}
```

`impl` 是 implementation（實作）的縮寫。`impl Robot { ... }` 的意思是「以下是屬於 `Robot` 的函數」。這種函數叫 **associated function**（關聯函數）。

呼叫時要說清楚是誰的函數：`Robot::new()`。`::` 讀作「底下的」，也就是「`Robot` 底下的 `new`」。

### `new` 只是習慣

`new` 不是特殊的語法，只是大家習慣用這個名字來「建立一個新的值」。讀程式時看到 `某某::new(...)`，就可以猜到它會給你一個 `某某`。

現在回頭看第 1 章第 20 集照抄的 `String::new()`，是不是看懂一點了？`String` 是一個型別，`new` 是它底下用來建立新值的函數。

### 為什麼不寫成一般的函數？

寫成 `fn new_robot() -> Robot` 也能動。放進 `impl` 的好處是**找得到**：想知道機器人能做什麼，看 `impl Robot` 就好。而且每個型別都可以有自己的 `new`，不會撞名。

## 重點整理

- `impl 型別 { ... }` 裡可以放屬於那個型別的函數。
- 用 `型別::函數()` 呼叫。
- 習慣上用 `new` 建立新的值。
