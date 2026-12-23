# `struct` update syntax

## 本集目標

用一個現有的值，建立只差幾個欄位的新值。

## 正文

> 補充第 3 章。

第 5 章第 22 集用過 `..Settings::default()`。後面其實可以放任何一個同型別的值：

```rust,editable
#[derive(Debug)]
struct Window {
    width: u32,
    height: u32,
    title: String,
    visible: bool,
}

fn main() {
    let a = Window {
        width: 800,
        height: 600,
        title: String::from("主視窗"),
        visible: true,
    };

    let b = Window {
        title: String::from("設定"),
        ..a
    };

    println!("{:?}", b);
    println!("{}", a.width);
    println!("{}", a.title);
}
```

`..a` 表示「其他沒寫的欄位，都從 `a` 拿」。它必須放在最後，而且後面不能有逗號。

### 拿走還是複製？

它是**一個欄位一個欄位**處理的，規則和平常的 `=` 一樣：

- 有 `Copy` 的欄位會複製。
- 其他的欄位會被 **move** 走。

上面的例子只從 `a` 拿了 `width`、`height`、`visible`，都有 `Copy`，所以 `a` 完全不受影響。

如果改成拿走 `title`：

```rust,compile_fail
struct Window {
    width: u32,
    title: String,
}

fn main() {
    let a = Window { width: 800, title: String::from("主視窗") };
    let b = Window { width: 1024, ..a }; // a.title 被拿走了

    println!("{} {}", b.width, b.title);
    println!("{}", a.width); // 這個還可以
    println!("{}", a.title); // 錯誤：已經被 move 了
}
```

只有 `title` 不能再用，`a.width` 還在。想保留完整的 `a`，就寫 `..a.clone()`（需要 `Clone`）。

## 重點整理

- `Window { title: ..., ..a }`：其他欄位從 `a` 拿。
- `..a` 要放在最後，不加逗號。
- `Copy` 的欄位會複製，其他的會被 move 走。
