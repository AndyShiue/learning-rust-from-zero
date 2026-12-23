# `move` 閉包

## 本集目標

讓閉包擁有它捕捉的變數。

## 正文

閉包會盡量用借的，能用 `&` 就不用 `&mut`，能用借就不拿走。這通常是好事，但如果閉包要活得比那些變數久，就會出問題：

```rust,compile_fail
fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    |x| x + n // 錯誤：n 在函數結束時就消失了
}
#
# fn main() {}
```

`n` 是 `make_adder` 的參數，函數結束就沒了，閉包卻還借著它。

加上 `move`，就是叫閉包**把用到的變數都拿走**：

```rust,editable
fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

fn main() {
    let add5 = make_adder(5);
    let add100 = make_adder(100);
    println!("{} {}", add5(1), add100(1)); // 6 101
}
```

用第 3 集的 `struct` 來想，`move` 把欄位從 `&i32` 變成了 `i32`。

`make_adder` 回傳一個閉包，型別寫不出來，所以用 `impl Fn(i32) -> i32`。這就是第 5 章第 17 集說的「名字寫不出來」的情況。

### `move` 不會決定種類

很多人以為 `move` 的閉包就是 `FnOnce`，其實無關：

- `move` 決定變數**怎麼進來**：拿走，還是借用。
- 種類看的是內容**怎麼使用**：讀取、修改，還是交出去。

`make_adder` 用了 `move`，但內容只是讀取 `n`，所以還是 `Fn`，可以呼叫很多次。

### 拿走的如果是參考

```rust,editable
fn main() {
    let s = String::from("你好");
    let r = &s;
    let show = move || println!("{}", r); // 拿走的是 r，不是 s
    show();
    println!("{}", s); // s 還在
}
```

`move` 只會拿走變數本身。變數是參考，拿走的就只是參考，它指到的資料還是別人的。

所以 `move` 不是萬能的。閉包裡帶著參考時，就算加了 `move`，還是不能活得比那份資料久：

```rust,compile_fail
fn make_checker(answer: &str) -> impl Fn(&str) -> bool {
    move |text| text == answer
}

fn main() {
    let check;
    {
        let answer = String::from("Rust");
        check = make_checker(&answer); // 錯誤：answer 活得不夠久
    }
    println!("{}", check("Rust"));
}
```

想讓閉包真的獨立，就要把**擁有的值**交給它，例如先用 `answer.to_string()` 做一個 `String`，再讓閉包拿走。

### 閉包也是值

閉包可以 move。如果捕捉到的東西全部都是 `Copy`，閉包就是 `Copy`；全部都有 `Clone`，閉包就能 `clone`。和 tuple 的規則一樣。

`move` 在多執行緒和非同步的程式裡會大量出現，因為那些閉包常常要活得比建立它的函數更久。

## 重點整理

- `move |參數| 內容` 讓閉包拿走用到的變數，不用借的。
- 閉包要離開建立它的函數時，通常需要 `move`。
- `move` 不影響閉包是 `Fn`、`FnMut` 還是 `FnOnce`。
- 變數本身是參考時，拿走的也只是參考，閉包仍然不能活得比原本的資料久。
