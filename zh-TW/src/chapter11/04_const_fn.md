# `const fn`

## 本集目標

讓函數在編譯的時候就算出答案。

## 正文

常數的值必須在編譯時期就知道，所以不能呼叫普通的函數：

```rust,editable
const fn minutes_to_seconds(m: u32) -> u32 {
    m * 60
}

const TIMEOUT: u32 = minutes_to_seconds(5);

fn main() {
    println!("{}", TIMEOUT);

    let m = 3;
    println!("{}", minutes_to_seconds(m)); // 平常也能用
}
```

在 `fn` 前面加上 `const`，就表示「這個函數**可以**在編譯時期執行」。`TIMEOUT` 的值是編譯器算的，執行檔裡直接就是 300。

`const fn` 也還是普通的函數，執行時期照樣可以呼叫。

### 能做什麼？

編譯的時候沒有檔案、沒有鍵盤，也沒有使用者，所以只能做單純的計算。`if`、`match`、`while`、`loop`、呼叫其他的 `const fn` 都可以。`println!`、讀檔案、呼叫普通的函數則不行。目前 `for` 也還不行，因為它背後要呼叫 `Iterator` 的方法；需要重複的時候可以用 `while`。

能做的事會隨著 Rust 改版越來越多，寫了不能用的東西，編譯器會告訴你。

### 編譯時期就檢查

在編譯時期計算的話，panic 會變成**編譯錯誤**：

```rust,compile_fail
const fn checked(percent: u32) -> u32 {
    if percent > 100 {
        panic!("百分比不能超過 100");
    }
    percent
}

const VOLUME: u32 = checked(150); // 錯誤：編譯時期就發現了

fn main() {
    println!("{}", VOLUME);
}
```

### `const` 區塊

想在一般的程式中間，強制某個計算在編譯時期完成，可以用 `const { }`：

```rust,editable
fn main() {
    let size = const { 24 * 60 * 60 };
    println!("{}", size);
}
```

## 重點整理

- `const fn` 可以在編譯時期執行，也可以當成普通的函數。
- 常數的值可以呼叫 `const fn` 計算。
- 編譯時期計算遇到 panic，會變成編譯錯誤。
