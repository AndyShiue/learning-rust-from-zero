# never type `!`

## 本集目標

認識代表「永遠不會有值」的型別。

## 正文

有些函數呼叫之後，就不會回來了：

```rust,should_panic
fn give_up(reason: &str) -> ! {
    eprintln!("無法繼續：{}", reason);
    panic!("{}", reason);
}

fn main() {
    give_up("設定檔不見了");
}
```

回傳型別 `!` 讀作 **never**，意思是「永遠不會回傳」。`std::process::exit` 就是這種函數，沒有 `break` 的 `loop` 也是。

### 為什麼 `match` 的分支可以是 `panic!`？

```rust,editable
fn main() {
    for text in ["10", "abc", "30"] {
        let n: i32 = match text.parse() {
            Ok(n) => n,
            Err(_) => continue, // 這裡為什麼不需要 i32？
        };
        println!("{}", n);
    }
}
```

`match` 的每個分支都要是同一種型別，但 `continue` 並沒有給出 `i32`。

因為 `continue` 的型別是 `!`。既然它**永遠不會產生值**，後面的 `n` 就不可能拿到奇怪的東西，所以 `!` 可以當成任何型別。`return`、`break`、`panic!()`、`todo!()` 都是一樣的。前面一直在用這個規則，現在知道它的名字了。

### 不可能發生的錯誤

`!` 也可以放在其他型別裡面：

```rust,editable
fn always_ok() -> Result<i32, !> {
    Ok(42)
}

fn main() {
    let Ok(n) = always_ok();
    println!("{}", n);
}
```

`Result<i32, !>` 表示「永遠不會是 `Err`」，因為沒有任何值可以放進去。編譯器也知道，所以 `let Ok(n) = ...` 不需要處理 `Err`。

有些 `trait` 規定要回傳 `Result`，而你的實作不可能失敗，就能這樣寫。標準庫裡還會看到 `Infallible`，它也是用來表示不可能發生的錯誤。

要注意，`!` 可以當成任何型別，但 `Result<i32, !>` 不會自動變成 `Result<i32, String>`。它真的有一個值，只是裡面寫著 `!`。需要時先把值取出來，再重新包裝。

## 重點整理

- `!` 是永遠不會有值的型別，用在不會回傳的函數。
- `return`、`break`、`continue`、`panic!()` 的型別都是 `!`，可以放在需要任何型別的地方。
- `Result<T, !>` 表示不可能失敗。
