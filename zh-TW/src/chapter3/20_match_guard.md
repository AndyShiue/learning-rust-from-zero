# `match` guard

## 本集目標

在 pattern 之外，再加上一個條件。

## 正文

pattern 擅長檢查「長什麼樣子」，但有些問題它問不出來，例如「電量夠不夠走這段距離」，要計算過才知道。這時可以在 pattern 後面加上 `if 條件`，叫做 **guard**：

```rust,editable
enum Command {
    Wait(i32),
    Walk(i32),
}

fn run(command: Command, battery: i32) {
    match command {
        Command::Walk(steps) if steps > battery => {
            println!("電量不夠走 {} 步", steps);
        }
        Command::Walk(steps) => println!("走 {} 步", steps),
        Command::Wait(seconds) => println!("等待 {} 秒", seconds),
    }
}

fn main() {
    run(Command::Walk(5), 80);
    run(Command::Walk(200), 80);
    run(Command::Wait(3), 80);
}
```

第一個分支會先看 pattern：是 `Walk` 嗎？是的話，取出 `steps`，再檢查 `steps > battery`。**兩關都過**才會執行。

guard 沒過的話，不是整個 `match` 結束，而是**繼續往下找**。所以 `Walk(5)` 在第一個分支被擋下，接著由第二個分支處理。

### 要和變數比較，寫在 guard 裡

```rust,editable
fn main() {
    let target = 50;
    let position = 50;

    match position {
        p if p == target => println!("到了"),
        p if p < target => println!("還差 {} 步", target - p),
        _ => println!("走過頭了"),
    }
}
```

為什麼不直接在 pattern 的位置寫 `target`？因為 pattern 裡單獨一個名字的意思是「**建立一個新變數**」，不管是什麼值都會符合，和外面的 `target` 沒有關係，只是剛好同名。這是很容易誤會的地方。（`const` 是例外，在 pattern 裡寫 `MAX_SCORE`，真的會和它的值比較。）

範圍也一樣，`0..=target` 不能編譯。pattern 裡的範圍，兩端必須在編譯時期就決定，例如直接寫的數字或 `const`。只要牽涉到執行時才知道的值，就寫在 guard 裡。

### 最後要留一個沒有條件的分支

```rust,compile_fail
fn main() {
    let n = 5;
    match n { // 錯誤：編譯器認為沒有涵蓋所有情況
        x if x >= 0 => println!("{} 不是負數", x),
        x if x < 0 => println!("{} 是負數", x),
    }
}
```

我們看得出這兩個條件涵蓋了所有數字，但編譯器不會去推理條件之間的關係。把最後一個的 `if` 拿掉就好，反正走到那裡的一定是負數。

## 重點整理

- `pattern if 條件 => ...`：pattern 符合，而且條件成立，才會執行。
- 條件裡可以用剛取出的變數，也可以用外面的變數。
- pattern 裡的名字是新變數；要和外面的變數比較，得寫在 guard 裡。
- 條件不成立時，會繼續檢查後面的分支。
- 編譯器不會分析條件的邏輯，通常要留一個沒有 guard 的分支。
