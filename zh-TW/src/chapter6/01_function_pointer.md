# 函數指標

## 本集目標

把函數當成值，存進變數或傳給別人。

## 正文

```rust,editable
fn double(x: i32) -> i32 {
    x * 2
}

fn square(x: i32) -> i32 {
    x * x
}

fn apply_twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    let f: fn(i32) -> i32 = double;
    println!("{}", f(5)); // 10

    println!("{}", apply_twice(double, 3)); // 12
    println!("{}", apply_twice(square, 3)); // 81
}
```

重點是有沒有括號：

- `double(5)`：**呼叫**函數，得到 10。
- `double`：函數**本身**，可以存進變數、傳給別的函數。

它的型別寫成 `fn(i32) -> i32`，意思是「收一個 `i32`，回傳 `i32` 的函數」，叫做**函數指標**。只要參數和回傳型別相同，不管叫什麼名字、做什麼事，都是同一種型別。

`apply_twice` 不在乎 `f` 是什麼，只負責做兩次。「做什麼」由呼叫的人決定。

既然是值，也可以放進陣列：

```rust,editable
fn double(x: i32) -> i32 { x * 2 }
fn square(x: i32) -> i32 { x * x }

fn main() {
    let steps: [(&str, fn(i32) -> i32); 2] = [("加倍", double), ("平方", square)];
    for (name, f) in steps {
        println!("{}：{}", name, f(7));
    }
}
```

### 它的限制

函數只能使用自己的參數，看不到別人的區域變數。假設想做「加上使用者輸入的數字」，而 `apply_twice` 只會傳一個參數進來，那個數字就沒有地方可以放。下一集的閉包就是來解決這件事的。

## 重點整理

- 函數名字不加括號，就是函數本身，可以當成值。
- 型別寫成 `fn(參數型別) -> 回傳型別`。
- 函數不能使用外面的區域變數。
