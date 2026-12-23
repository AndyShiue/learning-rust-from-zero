# move

## 本集目標

看懂所有權什麼時候會換人。

## 正文

```rust,compile_fail
fn main() {
    let a = String::from("購物清單");
    let b = a;
    println!("{}", a); // 錯誤：a 已經不能用了
    println!("{}", b);
}
```

按下執行，看看編譯器指出的兩個位置：一個是 `let b = a;`，值在這裡被移走；另一個是 `println!("{}", a)`，移走之後又拿來用。

### 為什麼不能兩個都留著？

`let b = a;` 會把 stack 上的三個數字交給 `b`，heap 上的字串內容留在原地：

```ignore
a ---+
     |
     +---> heap 上的「購物清單」
     |
b ---+
```

如果 `a` 和 `b` 都算數，它們就會指向**同一塊**空間。離開作用域時，兩個都會去歸還，也就是還了兩次。所以 Rust 規定，值交給 `b` 之後，`a` 就作廢。鑰匙圈換到 `b` 手上了。

這就是 **move**。它很便宜，不管字串有多長，移動的都只是那三個數字。

### 傳進函數也是 move

```rust,compile_fail
fn print_list(list: String) {
    println!("清單：{}", list);
} // list 在這裡離開作用域，字串被清理

fn main() {
    let a = String::from("購物清單");
    print_list(a);
    println!("{}", a); // 錯誤：a 已經交給 print_list 了
}
```

參數就像函數裡的新變數，把 `a` 傳進去，等於 `let list = a;`。函數結束時，`list` 離開作用域，字串也跟著清掉了。

### 從函數交出來也是 move

```rust,editable
fn make_list() -> String {
    let list = String::from("牛奶");
    list
}

fn add_eggs(mut list: String) -> String {
    list.push_str("、雞蛋");
    list
}

fn main() {
    let list = make_list();
    let list = add_eggs(list);
    println!("{}", list); // 牛奶、雞蛋
}
```

`make_list` 把所有權交給呼叫的人，所以字串不會在函數結束時被清掉。`add_eggs` 則是收下鑰匙圈，改完再還給你。

### 自己定義的型別也會 move

```rust,compile_fail
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let p = Point { x: 1, y: 2 };
    let q = p;
    println!("{}", p.x); // 錯誤：p 已經被移走
    println!("{}", q.y);
}
```

`Point` 裡面明明只有整數，沒有保險箱要退，為什麼也不行？因為 Rust 預設**所有自訂型別都會 move**，除非你明確說它可以隨便複製。怎麼說，之後會講到。

那整數呢？`let b = a;` 之後，如果 `a` 是 `i32`，它還可以繼續用。這也留到講 `Copy` 的時候一起解釋。

## 重點整理

- 把值給另一個變數、傳進函數、從函數回傳，所有權都會轉移，這就是 **move**。
- move 之後，原本的變數不能再用，否則同一塊記憶體會被歸還兩次。
- move 只移動 stack 上的部分，heap 上的資料不會搬動。
- 自己定義的型別預設也會 move。
