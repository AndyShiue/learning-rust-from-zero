# `panic!` / `todo!` / `unimplemented!` / `unreachable!`

## 本集目標

認識四個會讓程式停下來的巨集，以及它們各自想告訴讀者什麼。

## 正文

> 補充第 5、7 章。`panic!` 在第 7 章第 6 集用過，另外三個是第一次出現。

這四個執行到的時候都會 panic。差別在於**意思**，寫給讀程式的人看。

### `panic!`：出了嚴重的錯

```rust,should_panic
fn set_volume(v: i32) {
    if v < 0 {
        panic!("音量不能是負數，收到 {}", v);
    }
    println!("音量 {}", v);
}

fn main() {
    set_volume(30);
    set_volume(-5);
}
```

用在「呼叫的人用錯了」或「繼續下去只會更糟」的時候。如果是合理會發生的失敗，例如使用者打錯字，應該回傳 `Result`。

### `todo!`：還沒寫，之後會寫

```rust,editable
fn load_users() -> Vec<String> {
    vec![String::from("小明")]
}

fn send_email(user: &str) -> Result<(), String> {
    todo!("等選好寄信的服務")
}

fn main() {
    println!("{:?}", load_users());
}
```

`send_email` 說好要回傳 `Result`，裡面卻什麼都沒回傳，照樣可以編譯。這讓你先決定好所有函數的樣子，確定組合起來沒問題，再一個一個填進去。設計程式的時候很好用。

為什麼可以？因為 `todo!()` 執行到就會停止，永遠不會真的交出一個值，所以放在任何型別的位置都說得通。

### `unimplemented!`：沒有做

和 `todo!` 幾乎相同，但沒有承諾之後會做。例如 `trait` 規定了某個方法，但對這個型別來說沒有意義。

### `unreachable!`：不可能到這裡

```rust,editable
fn main() {
    let n: i32 = 17;
    let kind = match n.rem_euclid(3) {
        0 => "整除",
        1 => "餘 1",
        2 => "餘 2",
        _ => unreachable!("除以 3 的餘數只會是 0、1、2"),
    };
    println!("{}", kind);
}
```

（`rem_euclid` 是結果不會是負數的 `%`。）

我們知道不會有其他結果，但編譯器只看到 `i32`，堅持要處理。`unreachable!` 是在說：「我確定這裡走不到。如果真的走到了，就是我的邏輯有錯。」

不過，如果能調整型別，讓不可能的情況根本寫不出來，會比 `unreachable!` 更好，就像用 `enum` 代替數字。

## 重點整理

- 四個都會 panic，差別是想表達的意思。
- `panic!`：嚴重的錯；`todo!`：還沒寫。
- `unimplemented!`：沒有做；`unreachable!`：照理說走不到。
- `todo!()` 可以放在任何型別的位置，適合先搭好架構。
