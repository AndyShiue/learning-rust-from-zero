# early `return`

## 本集目標

在函數做到一半時就提早回傳。

## 正文

回傳值通常在最後一行，但有時候一開始就知道不用往下做了：

```rust,editable
fn divide(a: i32, b: i32) -> i32 {
    if b == 0 {
        println!("不能除以零！");
        return 0;
    }

    a / b
}

fn main() {
    println!("{}", divide(10, 3)); // 3
    println!("{}", divide(10, 0)); // 先印出提醒，再印出 0
}
```

`return 0;` 會立刻離開函數，把 0 交回去，後面的 `a / b` 不會執行。

（除以零時回傳 0 其實不太好，呼叫的人分不出是「答案真的是 0」還是「出錯了」。第 5 章第 8 集會有更好的做法。）

### 先把不對的情況擋掉

這種寫法叫 **guard clause**（守衛子句），像門口的警衛：不符合條件的先請走，後面的程式碼就能放心地假設一切正常。它和第 1 章第 27 集用 `continue` 排除不要的情況，是同樣的想法。

### 沒有回傳值的函數

直接寫 `return;`：

```rust,editable
fn print_age(age: i32) {
    if age < 0 {
        println!("年齡不能是負數");
        return;
    }
    println!("你今年 {} 歲", age);
}

fn main() {
    print_age(25);
    print_age(-3);
}
```

### 不用每次都寫 `return`

函數最後一行寫 `return a + b;` 也能跑，但 Rust 的習慣是只寫 `a + b`。這樣讀程式的人看到 `return`，就知道「這裡提早離開了」。

## 重點整理

- `return 值;` 會立刻離開函數，並回傳那個值。
- 適合先擋掉不正常的情況，讓後面的程式碼保持單純。
- 沒有回傳值的函數用 `return;`。
- 最後一行的回傳值，習慣上不寫 `return`。
