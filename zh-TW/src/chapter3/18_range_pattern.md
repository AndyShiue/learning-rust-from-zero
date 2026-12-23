# range pattern

## 本集目標

用範圍來比對。

## 正文

第 1 章第 11 集用一串 `else if` 判斷等第，換成 `match` 會整齊很多：

```rust,editable
fn main() {
    let score = 85;

    let grade = match score {
        90..=100 => 'A',
        80..90 => 'B',
        70..80 => 'C',
        0..70 => 'F',
        _ => '?',
    };

    println!("{}", grade); // B
}
```

範圍的寫法和 `for` 用的一樣：`..=` 包含結尾，`..` 不包含。

還可以只寫一邊：

```rust,editable
fn main() {
    let temperature = 36;

    match temperature {
        ..0 => println!("零下"),
        0..=30 => println!("還好"),
        31.. => println!("很熱"),
    }
}
```

`..0` 是小於 0，`31..` 是 31 以上。這三個合起來剛好涵蓋所有整數，所以不用再寫 `_`。編譯器真的會幫你檢查中間有沒有空隙。

### `char` 也有範圍

```rust,editable
fn main() {
    let c = 'g';

    match c {
        'a'..='z' => println!("小寫英文字母"),
        'A'..='Z' => println!("大寫英文字母"),
        '0'..='9' => println!("數字"),
        _ => println!("其他"),
    }
}
```

### 兩種 `..` 別搞混

- `Robot { battery, .. }` 的 `..`：忽略剩下的欄位。
- `80..90` 的 `..`：從哪裡到哪裡。

看它**旁邊有沒有數字或字元**，就能分辨。

## 重點整理

- pattern 可以寫成範圍：`80..90`（不含結尾）、`90..=100`（包含結尾）。
- 可以只寫一邊：`..0`、`31..`。
- 數字和 `char` 都能用。
