# `char`

## 本集目標

認識用來存放「一個字元」的型別。

## 正文

雙引號包起來的是一串文字，叫做**字串**（string）。如果只要**一個**字元，用單引號：

```rust,editable
fn main() {
    let grade: char = 'A';
    let word: char = '好';
    let crab: char = '🦀';

    println!("{} {} {}", grade, word, crab);
}
```

這種型別叫 `char`（character，字元）。英文字母、中文字和這隻螃蟹，都能放進一個 `char`。全世界的文字都收在一套共同的編號裡，叫做 **Unicode**，`char` 存的就是其中一個字元。

### 單引號和雙引號不能互換

- `'A'`：一個 `char`。
- `"A"`：一個字串，只是剛好只有一個字。

它們是不同的型別。單引號裡放超過一個字元，會編譯失敗：

```rust,compile_fail
fn main() {
    let c = 'AB'; // 錯誤：char 只能放一個字元
}
```

## 重點整理

- `char` 是一個字元，用**單引號**：`'A'`、`'好'`、`'🦀'`。
- 字串是一串文字，用**雙引號**：`"Hello"`。
- `'A'` 和 `"A"` 是不同的型別。
