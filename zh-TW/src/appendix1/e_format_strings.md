# 格式化字串進階

## 本集目標

控制 `println!` 印出來的樣子。

## 正文

> 補充第 1、2 章。這些寫法在 `format!`、`print!`、`panic!` 等巨集也能用。

### 直接寫變數名稱

```rust,editable
fn main() {
    let name = "小明";
    let age = 10;
    println!("{name} 今年 {age} 歲");
    println!("{name:?}"); // 加上 :? 就是 Debug
}
```

大括號裡只能放**變數名稱**，不能放 `{age + 1}` 或 `{user.name}` 這類運算。那些還是要放在後面，兩種可以混用：

```rust,editable
fn main() {
    let name = "小明";
    let age = 10;
    println!("{name} 明年 {} 歲", age + 1);
}
```

### 指定第幾個

```rust,editable
fn main() {
    println!("{0} 和 {1}，{1} 和 {0}", "甲", "乙");
    println!("{who} 說 {what}，{who} 走了", who = "小明", what = "再見");
}
```

同一個值要出現很多次的時候很方便。

### 小數位數

```rust,editable
fn main() {
    let price = 12.3456;
    println!("{:.2}", price); // 12.35，小數兩位
    println!("{price:.0}");   // 12
}
```

冒號後面是格式。`.2` 表示小數點後兩位，會四捨五入。

### 寬度與對齊

```rust,editable
fn main() {
    println!("[{:5}]", 42);     // [   42]，數字預設靠右
    println!("[{:<5}]", 42);    // [42   ]，靠左
    println!("[{:^6}]", "ab");  // [  ab  ]，置中
    println!("[{:>6}]", "ab");  // [    ab]，靠右
    println!("[{:*^6}]", "ab"); // [**ab**]，用 * 填滿
    println!("[{:05}]", 42);    // [00042]，前面補 0
}
```

`<`、`^`、`>` 的方向，就是文字靠的那一邊。印表格的時候很好用，不過中文字在畫面上比較寬，不一定能對齊。

寬度也可以放在變數裡，後面加 `$`：`{:>width$}`。

### 其他進位

```rust,editable
fn main() {
    let n = 255;
    println!("{:x} {:X}", n, n);   // ff FF，十六進位
    println!("{:o}", 8);           // 10，八進位
    println!("{:b}", 5);           // 101，二進位
    println!("{:08b}", 5);         // 00000101，補到八位
    println!("{:#x} {:#b}", n, 5); // 0xff 0b101，加上開頭
}
```

### 印出大括號

寫兩個就會變成一個：

```rust,editable
fn main() {
    println!("{{}}"); // {}
}
```

完整的規則在[官方文件](https://doc.rust-lang.org/std/fmt/)，不用背，需要時再查。

## 重點整理

- `{name}` 直接印變數，但不能放運算。
- 冒號後面是格式：`{:.2}` 小數位數、`{:>8}` 寬度與對齊、`{:05}` 補 0。
- `{:x}` 十六進位、`{:b}` 二進位。
- `{{` 和 `}}` 印出大括號。
