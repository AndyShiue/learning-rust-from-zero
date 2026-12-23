# 可變借用 `&mut`

## 本集目標

把資料借給別人修改。

## 正文

```rust,editable
fn add_eggs(list: &mut String) {
    list.push_str("、雞蛋");
}

fn main() {
    let mut list = String::from("牛奶");
    add_eggs(&mut list);
    println!("{}", list); // 牛奶、雞蛋
}
```

`&mut` 是「借你，而且你可以改」。拿到的參考叫做**可變參考**，型別是 `&mut String`。

和前面 move 進去再還回來的 `add_eggs` 比較一下，這次不用回傳，`main` 裡的 `list` 就直接被改到了。

要用 `&mut` 出借，有三個地方要寫 `mut`：

1. `let mut list`：變數本身要允許修改。
2. `&mut list`：出借時講明可以改。
3. `list: &mut String`：函數宣告它會改。

看起來囉嗦，但讀程式的人因此佔了便宜：看到 `add_eggs(&mut list)`，不用去翻函數的內容，就知道 `list` 可能會變；看到 `count(&list)`，就知道一定不會變。

### 改整個值要用 `*`

```rust,editable
fn double(n: &mut i32) {
    *n *= 2;
}

fn main() {
    let mut x = 21;
    double(&mut x);
    println!("{}", x); // 42
}
```

`n` 是參考，`*n` 才是它指到的那個整數。`*n *= 2` 是「把 `n` 指到的整數乘以 2」。

改欄位的時候就不需要，Rust 會自動順著參考找過去：

```rust,editable
struct Robot {
    battery: i32,
}

fn recharge(robot: &mut Robot) {
    robot.battery = 100;
}

fn main() {
    let mut robot = Robot { battery: 5 };
    recharge(&mut robot);
    println!("{}", robot.battery); // 100
}
```

## 重點整理

- `&mut 值` 借出去讓別人修改，得到**可變參考**。
- 變數要是 `let mut`，參數型別寫 `&mut 型別`。
- 修改整個值要寫 `*r = ...`，修改欄位可以直接寫 `r.欄位 = ...`。
