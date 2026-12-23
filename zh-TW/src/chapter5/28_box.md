# `Box<T>`

## 本集目標

把任何值放到 heap 上。

## 正文

`Box<T>` 是最單純的智慧指標：**一把鑰匙，一個保險箱**，裡面放一個 `T`。

```rust,editable
fn main() {
    let b = Box::new(5);
    println!("{}", b);
} // 保險箱自動退租
```

```ignore
b ---> heap 上的 5
```

存著「某個東西在哪裡」的值，叫做**指標**（pointer）。參考也是一種指標。`Box` 除了記住位置，還**擁有**那個東西，負責清理它，所以叫**智慧指標**。

只放一個 5 沒什麼意義，放在 stack 上就好。`Box` 有它真正派得上用場的地方。

### 大小算不出來的型別

假設要表示一串數字，每一節有一個數字，後面接著下一節：

```rust,compile_fail
enum List {
    Node(i32, List), // 錯誤：大小是無限的
    End,
}
#
# fn main() {}
```

`List` 多大？至少要放得下一個 `i32` 加上另一個 `List`。那個 `List` 又要放得下一個 `i32` 加上另一個 `List`……永遠算不完。

解決方法是不要把下一節直接放在裡面，而是放在保險箱裡，只帶著鑰匙：

```rust,editable
enum List {
    Node(i32, Box<List>),
    End,
}

fn sum(list: &List) -> i32 {
    match list {
        List::Node(n, rest) => n + sum(rest),
        List::End => 0,
    }
}

fn main() {
    let list = List::Node(1, Box::new(List::Node(2, Box::new(List::End))));
    println!("{}", sum(&list)); // 3
}
```

不管保險箱裡的東西多大，鑰匙永遠一樣大，所以 `List` 的大小就算得出來了。這種「裡面有自己」的型別叫**遞迴型別**，資料夾裡有資料夾、留言底下有留言，都是這種形狀。

（`match list` 的對象是參考 `&List`，所以取出來的 `n` 和 `rest` 也自動變成參考，不會把東西搬走。）

### 其他用途

- **很大的資料**：stack 的空間不大，太大的資料適合放在 heap 上。而且 move 一個 `Box` 只會移動位置，不用搬動整份資料。
- **不知道實際型別的值**：第 11 章的 `dyn Trait` 會用到。

### 所有權和平常一樣

`Box` 只有一把鑰匙，所以會 move，不是 `Copy`。`clone` 的時候，會連同裡面的值一起複製到新的保險箱。

## 重點整理

- `Box<T>` 把一個值放在 heap 上，並且擁有它。
- 鑰匙的大小固定，所以遞迴型別要用 `Box` 包起來。
- `Box` 會 move，離開作用域時會自動清理裡面的值。
