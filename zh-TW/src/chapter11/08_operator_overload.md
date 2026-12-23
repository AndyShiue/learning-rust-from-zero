# 運算子重載

## 本集目標

讓自己的型別也能用 `+`、`==`、`[]`。

## 正文

`a + b` 其實是在呼叫一個 `trait` 的方法。替自己的型別加上那個 `trait`，就能使用 `+`：

```rust,editable
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;

    fn add(self, other: Point) -> Point {
        Point { x: self.x + other.x, y: self.y + other.y }
    }
}

fn main() {
    let a = Point { x: 1, y: 2 };
    let b = Point { x: 10, y: 20 };
    println!("{:?}", a + b);
}
```

定義用到了前面學的兩個東西：

```rust,ignore
trait Add<Rhs = Self> {
    type Output;
    fn add(self, rhs: Rhs) -> Self::Output;
}
```

- `Rhs = Self`：右邊的型別，預設和左邊相同。
- `Output`：相加的結果，不一定和左邊相同。

注意 `add` 拿的是 `self`，會**拿走所有權**。這就是為什麼 `String + &str` 之後，左邊的 `String` 就不能再用了。`Point` 有 `Copy`，所以不受影響。

### 右邊可以是別的型別

```rust,editable
use std::ops::Mul;

#[derive(Debug, Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

impl Mul<i32> for Point {
    type Output = Point;

    fn mul(self, k: i32) -> Point {
        Point { x: self.x * k, y: self.y * k }
    }
}

fn main() {
    println!("{:?}", Point { x: 1, y: 2 } * 3);
}
```

這只處理 `Point * i32`。`3 * point` 要另外寫 `impl Mul<Point> for i32`。

### 常見的對應

| 運算子 | `trait` |
|---|---|
| `+`、`-`、`*`、`/`、`%` | `Add`、`Sub`、`Mul`、`Div`、`Rem` |
| `-a`、`!a` | `Neg`、`Not` |
| `+=`、`-=` 等 | `AddAssign`、`SubAssign` 等 |
| `&`、`\|`、`^`、`<<`、`>>` | `BitAnd`、`BitOr`、`BitXor`、`Shl`、`Shr` |
| `==`、`<` | `PartialEq`、`PartialOrd` |
| `a[i]` | `Index`、`IndexMut` |
| `*a` | `Deref`、`DerefMut` |

`HashSet` 的 `&a | &b`，就是替 `&HashSet` 實作了 `BitOr`。

`+=` 是獨立的，有了 `+` 不代表就有 `+=`。它收的是 `&mut self`，直接修改左邊，不用產生新的值。

### `[]` 也可以

```rust,editable
use std::ops::Index;

struct Week {
    temps: [i32; 7],
}

impl Index<&str> for Week {
    type Output = i32;

    fn index(&self, day: &str) -> &i32 {
        match day {
            "一" => &self.temps[0],
            "日" => &self.temps[6],
            _ => panic!("這裡只示範兩天"),
        }
    }
}

fn main() {
    let week = Week { temps: [28, 30, 31, 29, 27, 33, 32] };
    println!("{}", week["日"]);
}
```

`index` 回傳參考，但 `week["日"]` 會自動加上 `*`，所以用起來就是 `i32`。`HashMap` 的 `scores["小明"]` 也是這樣，找不到就會 panic。

### 不要做出奇怪的事

讓 `+` 去寫檔案，或讓 `==` 只比較一半，語法上都可以，但讀的人會被騙。只有意思很明顯的時候才重載。

## 重點整理

- 運算子都對應到 `std::ops` 或 `std::cmp` 的 `trait`，實作就能使用。
- `Add` 的 `Rhs` 是右邊的型別，`Output` 是結果的型別。
- `+` 會拿走兩邊的所有權，`+=` 則是修改左邊。
