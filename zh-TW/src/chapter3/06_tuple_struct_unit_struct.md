# tuple `struct` 與 unit `struct`

## 本集目標

認識另外兩種 `struct`：一種欄位沒有名字，一種連欄位都沒有。

## 正文

### tuple `struct`

欄位的意思一看就懂時，可以不取名字：

```rust,editable
struct Color(u8, u8, u8);

fn main() {
    let orange = Color(255, 165, 0);
    println!("紅 {} 綠 {} 藍 {}", orange.0, orange.1, orange.2);
}
```

它像 tuple 一樣用 `.0`、`.1` 取值，但有自己的型別名字。

### 只有一個欄位也很有用

```rust,compile_fail
struct Meters(f64);
struct Feet(f64);

fn build_wall(height: Meters) {
    println!("蓋一面 {} 公尺高的牆", height.0);
}

fn main() {
    build_wall(Meters(3.0));
    build_wall(Feet(3.0)); // 錯誤：這是英尺，不是公尺
}
```

公尺和英尺裡面都是 `f64`，但包成不同的型別之後，就不可能不小心混用。如果參數直接寫 `f64`，傳錯單位時沒有人會提醒你。

這種只包一個值的 `struct` 常叫做 **newtype**，是用型別防止錯誤的典型例子。

### unit `struct`

也可以一個欄位都沒有：

```rust,editable
struct Marker;

fn main() {
    let _m = Marker;
}
```

它不帶任何資料，只有名字。現在看起來沒有用，等第 4 章第 5 集學到 `trait` 之後，就會遇到「只需要一個型別，不需要資料」的情況。

## 重點整理

- `struct 名字(型別, ...);` 是 tuple `struct`，用 `.0`、`.1` 取值。
- 把一個值包成新型別，可以避免混用意義不同的資料。
- `struct 名字;` 是 unit `struct`，沒有任何資料。
- 就算裡面的型別一樣，名字不同就是不同的型別。
