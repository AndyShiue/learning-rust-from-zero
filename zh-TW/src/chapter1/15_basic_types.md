# 型別

## 本集目標

認識「型別」是什麼，以及三個最常用的型別。

## 正文

我們已經用過整數、文字，還有 `true` 和 `false`。它們是不同**種類**的值：整數可以相加，`true` 不行；`if` 的條件可以放 `true`，不能放整數。

值的種類就叫做**型別**（type）。編譯器知道每個值的型別，才能在你把 `true` 拿去加 3 的時候提醒你。

### 把型別寫出來

在變數名字後面加上 `: 型別`：

```rust,editable
fn main() {
    let count: i32 = 5;
    let price: f64 = 3.5;
    let is_open: bool = true;

    println!("{} {} {}", count, price, is_open);
}
```

- `i32`：整數，可以是負的。
- `f64`：**浮點數**，可以有小數部分的數字。
- `bool`：布林值，只有 `true` 和 `false`。

### 平常可以不寫

```rust,noplayground
# fn main() {
    let count = 5;      // 編譯器判斷是 i32
    let price = 3.5;    // 編譯器判斷是 f64
    let is_open = true; // 編譯器判斷是 bool
# }
```

編譯器會從你給的值推斷出型別，這叫**型別推斷**（type inference）。所以前面幾集雖然都沒寫，但每個變數其實都有型別。

### 型別定了就不會變

```rust,compile_fail
fn main() {
    let mut count = 5;
    count = 3.5; // 錯誤：count 是整數，不能放浮點數
}
```

`mut` 讓你換掉**值**，不能換掉**型別**。

## 重點整理

- **型別**是值的種類，決定這個值能拿來做什麼。
- `i32` 是整數，`f64` 是浮點數，`bool` 是 `true` 或 `false`。
- 用 `let x: i32 = 5;` 標註型別，但大多時候編譯器會自己推斷。
- `mut` 可以改值，不能改型別。
