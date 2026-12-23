# `AsRef<T>` / `AsMut<T>`

## 本集目標

看懂 `impl AsRef<str>` 這種參數。

## 正文

等一下要學的檔案函數，參數會寫成 `impl AsRef<Path>`。先來看看 `AsRef` 是什麼。

`AsRef<T>` 的意思是「可以借出一個 `&T`」：

```rust,editable
fn count_bytes(text: impl AsRef<str>) -> usize {
    text.as_ref().len()
}

fn main() {
    println!("{}", count_bytes("你好")); // &str
    println!("{}", count_bytes(String::from("你好"))); // String

    let s = String::from("你好");
    println!("{}", count_bytes(&s)); // &String，s 還可以用
    println!("{}", s);
}
```

`String` 和 `&str` 都能借出 `&str`，所以都收。在函數裡，呼叫 `as_ref()` 就能得到 `&str`。

### 和直接寫 `&str` 有什麼不同？

如果只收文字，寫 `&str` 就好，比較單純。`AsRef` 適合**很多種型別都說得通**的情況。例如檔案的位置，可以是 `&str`、`String`，也可以是下一集的 `Path`。寫成 `impl AsRef<Path>`，呼叫的人就不必先轉換。

### 和 `Deref` 有什麼不同？

- `Deref` 只能有一個目標，而且 Rust 會自動使用。
- `AsRef` 可以有很多個目標，但要自己呼叫 `as_ref()`。`String` 同時有 `AsRef<str>`、`AsRef<[u8]>`、`AsRef<Path>`。

### 和 `Into` 有什麼不同？

- `impl Into<String>`：我要**擁有**它，拿去保存。
- `impl AsRef<str>`：我只要**借來看**一下。

看簽名用哪一個，就知道函數打算怎麼使用你的資料。

### `AsMut`

可以借出 `&mut T` 的版本，比較少見：

```rust,editable
fn clear_all(nums: &mut impl AsMut<[i32]>) {
    for n in nums.as_mut() {
        *n = 0;
    }
}

fn main() {
    let mut a = vec![1, 2, 3];
    let mut b = [4, 5];
    clear_all(&mut a);
    clear_all(&mut b);
    println!("{:?} {:?}", a, b);
}
```

`Vec` 和陣列都能借出 `&mut [i32]`，所以都可以傳進來。

## 重點整理

- `impl AsRef<T>` 收下任何可以借出 `&T` 的型別，用 `as_ref()` 取得。
- 適合呼叫的人可能有很多種型別的情況。
- 要保存用 `Into`，只是借來看用 `AsRef`。
