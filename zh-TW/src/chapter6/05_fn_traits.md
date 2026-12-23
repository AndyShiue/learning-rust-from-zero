# `FnOnce` / `FnMut` / `Fn`

## 本集目標

寫出接收閉包的函數。

## 正文

每個閉包的型別都不同，而且寫不出名字，那參數要怎麼寫？答案是第 5 章的老朋友：用 `trait`。`Fn`、`FnMut`、`FnOnce` 就是標準庫裡的三個 `trait`。

```rust,editable
fn repeat(times: i32, mut action: impl FnMut(i32)) {
    for i in 1..=times {
        action(i);
    }
}

fn main() {
    let mut total = 0;
    repeat(5, |i| total += i);
    println!("{}", total); // 15

    repeat(3, |i| println!("第 {} 次", i));
}
```

`impl FnMut(i32)` 讀作「收一個 `i32`，沒有回傳值，可以呼叫很多次的東西」。有回傳值就寫 `impl FnMut(i32) -> bool`。

參數前面的 `mut` 是因為呼叫 `FnMut` 需要 `&mut self`。

### 它們的關係

```rust,ignore
trait FnOnce { /* ... */ }        // 至少能呼叫一次
trait FnMut: FnOnce { /* ... */ } // 能呼叫很多次
trait Fn: FnMut { /* ... */ }     // 能呼叫很多次，而且不修改任何東西
```

又是 supertrait。有 `Fn` 的，一定也有 `FnMut` 和 `FnOnce`。上一集說「能呼叫很多次的，也能只呼叫一次」，就是因為這個關係。

### 該用哪一個？

寫函數的人，要選**自己夠用，又最不為難別人**的：

1. 只會呼叫一次 → `FnOnce`，任何閉包都收得下。
2. 要呼叫很多次 → `FnMut`。
3. 要呼叫很多次，而且手上只有 `&`，或會被好幾個地方同時呼叫 → `Fn`。

```rust,editable
fn with_message(f: impl FnOnce() -> String) {
    println!("訊息：{}", f());
}

fn both(f: impl Fn(i32) -> i32) -> i32 {
    f(1) + f(2)
}

fn main() {
    let s = String::from("你好");
    with_message(|| s); // 把 s 搬走也沒關係，只呼叫一次

    println!("{}", both(|x| x * 10)); // 30
}
```

### 大寫和小寫

- `fn(i32) -> i32`：函數指標，是一種**型別**。
- `Fn(i32) -> i32`：`trait`，表示一種**能力**。

普通函數也有這三種能力，所以 `both(double)` 這樣傳函數名字也可以。

## 重點整理

- `Fn`、`FnMut`、`FnOnce` 是 `trait`，接收閉包時寫成 `impl FnMut(參數) -> 回傳`。
- 優先順序是 `FnOnce`、`FnMut`、`Fn`，選夠用的第一個。
- 小寫 `fn` 是型別，大寫 `Fn` 是 `trait`。
