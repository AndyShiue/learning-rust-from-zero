# `Deref`

## 本集目標

了解為什麼智慧指標用起來和裡面的東西一樣。

## 正文

上一集的 `b.wall` 是 `Rc<String>`，不是 `String`，但可以直接印出來，也可以直接呼叫 `String` 的方法：

```rust,editable
use std::rc::Rc;

fn main() {
    let s = Rc::new(String::from("hello"));
    println!("{}", s.len()); // 5，這是 String 的方法
}
```

這是 `Deref` 的功勞。它描述的能力是：**可以穿過我，借用裡面的東西**。

```rust,ignore
trait Deref {
    type Target; // 裡面是什麼型別
    fn deref(&self) -> &Self::Target;
}
```

`Rc<String>` 的 `Target` 是 `String`，所以從它可以借到 `&String`。有了這個能力，Rust 在三個地方會自動幫忙。

### 一、`*`

`*x` 就是「穿過 `x`，找到裡面的值」。對 `Rc`、`Box`，效果和對參考一樣：

```rust,editable
fn main() {
    let b = Box::new(5);
    println!("{}", *b + 1); // 6
}
```

編譯器會把 `*b` 看成 `*(b.deref())`。

### 二、用 `.` 呼叫方法

找不到方法時，Rust 會往裡面一層一層找。`s.len()` 先看 `Rc` 有沒有 `len`，沒有，就看裡面的 `String`，找到了。

如果兩層都有同名的方法，**外層優先**。`rc.clone()` 用的就是 `Rc` 的 `clone`，而不是裡面 `String` 的。想要後者，寫 `(*rc).clone()`。

### 三、傳參數時自動轉換

```rust,editable
use std::rc::Rc;

fn greet(name: &str) {
    println!("你好，{}", name);
}

fn main() {
    let a = String::from("小明");
    let b = Rc::new(String::from("小華"));
    greet(&a); // &String → &str
    greet(&b); // &Rc<String> → &String → &str
}
```

需要 `&str`，拿到的卻是 `&Rc<String>`，Rust 就一層一層穿過去，直到型別符合。這叫做 **deref coercion**。

第 4 章第 12 集說 `&String` 會自動變成 `&str`，原理就是這個：`String` 的 `Deref` 的 `Target` 是 `str`。`Vec<T>` 能當成 `&[T]`，也是同樣的道理。

### `DerefMut`：穿過去修改

`Deref` 只給 `&`。想要穿過去**修改**，需要 `DerefMut`：

```rust,ignore
trait DerefMut: Deref {
    fn deref_mut(&mut self) -> &mut Self::Target;
}
```

`Box` 有，因為只有一把鑰匙；`Rc` 沒有，因為可能還有別人在看。

```rust,editable
fn main() {
    let mut b = Box::new(String::from("你"));
    b.push('好'); // 穿過 Box，修改裡面的 String
    *b = format!("{}！", b);
    println!("{}", b); // 你好！
}
```

### 可以借，不能搬走

`Deref` 給的是參考，所以不能把裡面的東西搬走，除非它是 `Copy`。`let s = *rc;` 對 `Rc<String>` 是不行的。

`Box` 是唯一的例外。它是唯一的擁有者，搬走也不會影響別人，所以 Rust 特別允許 `let s = *b;`，把值從保險箱裡拿出來。

## 重點整理

- `Deref` 的意思是「可以穿過我，借用裡面的東西」。
- Rust 會在 `*`、用 `.` 呼叫方法、傳遞參考時自動使用它。
- `&String` 變成 `&str` 就是 deref coercion。
- `DerefMut` 用來修改；`Box` 有，`Rc` 沒有。
- 穿過 `Deref` 只能借用；`Box` 是特例，可以用 `*` 把值搬出來。
