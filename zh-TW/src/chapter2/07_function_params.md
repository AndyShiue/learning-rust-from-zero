# 函數參數

## 本集目標

讓函數接收外面傳進來的資料。

## 正文

```rust,editable
fn print_total(price: i32, count: i32) {
    println!("{} 元 x {} 個 = {} 元", price, count, price * count);
}

fn main() {
    print_total(30, 5);
    print_total(120, 2);
}
```

小括號裡的 `price` 和 `count` 叫做**參數**（parameter）。呼叫 `print_total(30, 5)` 時，`price` 會是 30，`count` 會是 5。同一個函數，每次給不同的值，就做不同的計算。

傳進去的時候看的是**順序**，不是名字。`print_total(5, 30)` 會變成單價 5 元、買 30 個。

### 參數的型別一定要寫

```rust,compile_fail
fn print_total(price, count) { // 錯誤：沒有寫型別
    println!("{}", price * count);
}
#
# fn main() {}
```

`let` 可以讓編譯器推斷型別，參數卻不行，這是故意的。參數是函數和外面的**約定**：想使用這個函數的人，只看第一行就該知道要給什麼，不必讀完裡面的程式碼。

給錯型別，或給的數量不對，編譯器都會擋下來。

### 參數只在函數裡有效

`price` 和 `count` 就像在函數的大括號裡建立的變數，外面看不到。其他函數裡就算有同名的變數，也互不相干。

## 重點整理

- 參數寫在小括號裡：`fn 名字(參數: 型別, ...)`。
- 呼叫時照順序把值傳進去。
- 參數一定要寫型別，這是函數和呼叫者之間的約定。
