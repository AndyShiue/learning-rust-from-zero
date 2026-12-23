# 為什麼 `poll` 需要 `Pin`

## 本集目標

看懂 `Pin<&mut Self>` 在保護什麼。

## 正文

`poll` 需要修改狀態機，所以要有 `&mut`。但是只要拿到普通的 `&mut T`，就有辦法把裡面的值搬走：

```rust,editable
fn main() {
    let mut a = String::from("甲");
    let mut b = String::from("乙");
    std::mem::swap(&mut a, &mut b); // 只有 &mut，就把兩個值對調了
    println!("{} {}", a, b);
}
```

`mem::swap` 交換兩個位置上的內容，`Option::take` 把裡面的值拿走。這些都是 move。

所以需要一種「**可以修改，但不能把整個值搬走**」的 `&mut`。這就是 `Pin<&mut T>`。

### 它是怎麼做到的？

`Pin` 沒有什麼特別的魔法，它只是一個把指標包起來的 `struct`，然後**不讓你拿到裡面的 `&mut T`**。拿不到 `&mut T`，就沒辦法呼叫 `swap`、`take`。

它保證的是：值**被固定之後，直到它被清理為止，都不會再移動**。所以要守住兩個地方：

1. **固定的時候**：不能留下別的方法，讓你之後還能搬走它。
2. **固定之後**：不能把普通的 `&mut T` 交出去。

`Box::pin(future)` 符合第一點：它拿走 `future` 的所有權，放到 heap 上，外面已經沒有別的變數可以碰到它了。

而上一集的 `Pin::new(&mut future)` 不符合。它只是借用一下，借用結束之後，`future` 這個變數還在你手上，隨時可以搬走。

### 可以做哪些事？

拿到 `Pin` 之後，可以：

- 讀取裡面的值，因為讀取不會搬動。
- 用 `as_mut()` 重新借出一個 `Pin<&mut T>`，所以可以 `poll` 很多次。
- 呼叫 `poll`。

### 固定的是值，不是指標

這裡最容易誤會。`Pin<Box<T>>` 這個指標**自己**是可以搬動的：

```rust,editable
fn main() {
    let a = Box::pin(String::from("hello"));
    println!("值在 {:p}", &*a);

    let mut list = Vec::new();
    list.push(a); // 搬進 Vec
    let b = list.pop().expect("是空的");
    println!("值在 {:p}", &*b); // 還是同一個位置
}
```

搬來搬去的是指標，heap 上的值從頭到尾都沒有動過。所以我們的 executor 可以把 `Pin<Box<dyn Future>>` 放進 `Task`、放進清單，都沒有問題。

### 平常碰不到

使用 Tokio 和 `.await` 的時候，這些事都已經處理好了。真的需要自己寫複雜的 `Future`，把裡面的欄位也固定起來時，可以使用 `pin-project` 這個 `crate`，它會幫你產生安全的程式碼。

## 重點整理

- 有了普通的 `&mut T`，就能用 `mem::swap` 等方法把值搬走。
- `Pin<&mut T>` 不讓你隨便拿到 `&mut T`，保證值固定之後不會再移動。
- `Pin` 固定的是指標指著的值，指標自己還是可以搬動。
