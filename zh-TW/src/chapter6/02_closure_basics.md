# 閉包用法展示

## 本集目標

寫出可以使用外面變數的小函數。

## 正文

```rust,editable
fn main() {
    let bonus = 10;
    let add_bonus = |score| score + bonus;

    println!("{}", add_bonus(75)); // 85
    println!("{}", add_bonus(60)); // 70
}
```

`|score| score + bonus` 就是一個**閉包**（closure）：

- 兩條直線中間是參數，相當於函數的括號。
- 後面是內容，算出來的就是回傳值。

它和函數最大的不同，是可以直接使用旁邊的 `bonus`。閉包會把用到的外部變數一起帶著，這叫做**捕捉**（capture）。

### 寫法

型別通常可以推斷，想寫也可以寫。內容比較長時用大括號：

```rust,editable
fn main() {
    let add = |a: i32, b: i32| a + b;
    let hello = || println!("沒有參數"); // 參數是空的
    let grade = |score: i32| -> char {
        if score >= 60 {
            'P'
        } else {
            'F'
        }
    };

    hello();
    println!("{} {}", add(1, 2), grade(75));
}
```

有寫回傳型別時，內容一定要用大括號包起來。

### 交給別人使用

閉包最常見的用途，是當場寫好，直接傳給某個方法。`Vec` 的 `retain` 會問你每個元素要不要留下：

```rust,editable
fn main() {
    let limit = 60;
    let mut scores = vec![85, 42, 73, 58, 91];

    scores.retain(|s| *s >= limit);
    println!("{:?}", scores); // [85, 73, 91]
}
```

`retain` 負責走訪和刪除，我們只提供判斷的標準。（它給的是元素的參考，所以用 `*s` 取得數字。）

`Option` 和 `Result` 的 `map` 可以在有值的時候加工：

```rust,editable
fn main() {
    let price: Option<i32> = Some(100);
    let text = price.map(|p| format!("{} 元", p));
    println!("{:?}", text); // Some("100 元")
}
```

### 閉包也能修改外面的變數

```rust,editable
fn main() {
    let mut removed = 0;
    let mut scores = vec![85, 42, 73];

    scores.retain(|s| {
        if *s >= 60 {
            true
        } else {
            removed += 1;
            false
        }
    });

    println!("留下 {:?}，移除 {} 個", scores, removed);
}
```

### 和函數指標的關係

沒有捕捉任何東西的閉包，和普通函數沒有差別，所以可以當成函數指標使用：`let f: fn(i32) -> i32 = |x| x + 1;`。有捕捉的就不行，因為函數指標沒有地方放那些變數。

那閉包把變數放在哪裡呢？下一集就來拆開看看。

## 重點整理

- 閉包寫成 `|參數| 內容`，沒有參數是 `||`。
- 閉包可以捕捉外面的變數，這是和函數最大的差別。
- 常見用法是直接寫在方法的括號裡，例如 `retain(|s| ...)`。
- 沒有捕捉東西的閉包，可以轉成函數指標。
