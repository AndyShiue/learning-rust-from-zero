# 邏輯運算子

## 本集目標

把好幾個條件組合成一個。

## 正文

「年滿 18 歲**而且**是學生」、「週末**或者**國定假日」、「**沒有**下雨」，這些話在程式裡用三個符號來寫：`&&`、`||`、`!`。

### `&&`：而且

兩邊**都**是 `true`，結果才是 `true`：

```rust,editable
fn main() {
    let age = 24;
    let is_student = true;

    if age >= 18 && is_student {
        println!("成年的學生");
    }
}
```

把 `age` 改成 15，或把 `is_student` 改成 `false`，都不會印出東西。

### `||`：或者

只要**有一邊**是 `true`，結果就是 `true`。兩邊都是 `true` 也算：

```rust,editable
fn main() {
    let is_weekend = false;
    let is_holiday = true;

    if is_weekend || is_holiday {
        println!("今天放假！");
    }
}
```

### `!`：不是

把 `true` 和 `false` 對調：

```rust,editable
fn main() {
    let raining = false;

    if !raining {
        println!("出門走走吧！");
    }
}
```

`!raining` 可以讀成「沒有在下雨」。

### 混在一起時加上括號

`&&` 會比 `||` 先算，就像乘法比加法先算。與其記住順序，不如直接加括號：

```rust,editable
fn main() {
    let is_member = false;
    let has_ticket = true;
    let is_open = true;

    if (is_member || has_ticket) && is_open {
        println!("請進");
    }
}
```

## 重點整理

- `&&`（而且）：兩邊都是 `true` 才是 `true`。
- `||`（或者）：至少一邊是 `true` 就是 `true`。
- `!`（不是）：把 `true` 和 `false` 對調。
- 混用時加上括號，意思才清楚。
