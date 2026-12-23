# `cargo test`

## 本集目標

寫測試，讓電腦替你檢查程式。

## 正文

改了程式之後，怎麼知道有沒有弄壞原本的功能？每次都手動試一遍，又累又容易漏。把檢查寫成程式，之後一個指令就能全部重跑：

```rust,noplayground
pub fn discount(price: i32, is_member: bool) -> i32 {
    if is_member && price >= 100 {
        price - 10
    } else {
        price
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn member_gets_discount() {
        assert_eq!(discount(100, true), 90);
    }

    #[test]
    fn small_order_has_no_discount() {
        assert_eq!(discount(99, true), 99);
    }

    #[test]
    fn guest_has_no_discount() {
        assert_eq!(discount(500, false), 500);
    }
}
#
# fn main() {}
```

執行：

```bash
cargo test
```

它會跑過每個測試，告訴你哪些通過、哪些失敗。

### 拆開來看

- `#[test]`：標示這個函數是測試。沒有 panic 就算通過。
- `assert_eq!(a, b)`：兩個必須相等，否則 panic，並顯示兩邊的值。
- `#[cfg(test)]`：這個模組只在測試時才編譯，不會出現在正式的程式裡。
- `use super::*;`：帶進上一層的所有東西。因為測試是子模組，所以連**私有的函數**也能測試。

類似的還有 `assert!(條件)`，條件必須成立；`assert_ne!(a, b)`，兩個必須不相等。

它們不只能用在測試裡。平常的程式也可以用 `assert!` 檢查「這裡不可能不成立」的事。如果檢查很花時間，可以用 `debug_assert!`，它在 release 版本裡會自動消失。

### 測試應該 panic 的情況

```rust,noplayground
fn withdraw(balance: i32, amount: i32) -> i32 {
    if amount > balance {
        panic!("餘額不足");
    }
    balance - amount
}

#[test]
#[should_panic(expected = "餘額不足")]
fn cannot_overdraw() {
    withdraw(100, 200);
}
#
# fn main() {}
```

`panic!("...")` 會主動讓程式 panic，並附上這段訊息。加上 `#[should_panic]`，有 panic 才算通過。`expected` 可以進一步確認訊息，避免因為其他原因 panic 而誤判。

還有一個常見的標記是 `#[ignore]`，用在很花時間，或需要特別環境的測試。平常會跳過它們，想跑的時候再用 `cargo test -- --ignored`。

### 要測試什麼？

最值得測試的是**邊界**：剛好 100 元、99 元、0 元、空的清單。錯誤最喜歡躲在這些地方。另外，每次修好一個錯誤，就替它加一個測試，保證它不會再回來。

讀別人的程式時，測試也是很好的說明書：它直接示範了每個函數該怎麼用，結果應該是什麼。

## 重點整理

- 加上 `#[test]` 的函數是測試，用 `cargo test` 執行。
- 用 `assert_eq!`、`assert!`、`assert_ne!` 檢查結果。
- 慣例是在檔案最後放 `#[cfg(test)] mod tests`，並寫 `use super::*;`。
- `#[should_panic]` 測試應該 panic 的情況。
