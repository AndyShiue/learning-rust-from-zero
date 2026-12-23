# fully qualified syntax

## 本集目標

看懂 `<Dog as Animal>::name(&dog)`。

## 正文

> 補充第 5 章。

### 兩個 `trait` 有同名的方法

```rust,editable
trait Pilot {
    fn hello(&self);
}

trait Singer {
    fn hello(&self);
}

struct Human;

impl Pilot for Human {
    fn hello(&self) {
        println!("我是機長");
    }
}

impl Singer for Human {
    fn hello(&self) {
        println!("我是歌手");
    }
}

fn main() {
    let h = Human;
    // h.hello(); // 錯誤：不知道是哪一個
    Pilot::hello(&h);
    Singer::hello(&h);
    <Human as Pilot>::hello(&h);
}
```

`h.hello()` 其實是一種簡寫。方法的第一個參數是 `self`，所以也能寫成普通的函數呼叫，自己把 `&h` 傳進去。這時候就可以在前面指明是哪一個 `trait`。（只有一個 `hello` 的時候，寫 `Human::hello(&h)` 也可以，別人的程式裡常會看到這種寫法。）

三種寫法，由簡單到完整：

```ignore
h.hello()                      讓 Rust 自己找
Pilot::hello(&h)               指定 trait
<Human as Pilot>::hello(&h)    指定型別和 trait
```

最後一種叫做 **fully qualified syntax**，讀作「把 `Human` 當作 `Pilot`，用它的 `hello`」。

### 沒有 `self` 的時候

有 `&h` 的話，Rust 可以從它的型別知道是 `Human`。但關聯函數沒有 `self`，就沒有線索，只能寫完整：

```rust,editable
trait Pilot {
    fn job() -> String;
}

trait Singer {
    fn job() -> String;
}

struct Human;

impl Pilot for Human {
    fn job() -> String {
        String::from("開飛機")
    }
}

impl Singer for Human {
    fn job() -> String {
        String::from("唱歌")
    }
}

fn main() {
    println!("{}", <Human as Pilot>::job());
    println!("{}", <Human as Singer>::job());
}
```

### associated type 也會用到

```rust,editable
fn first(v: Vec<i32>) -> Option<<Vec<i32> as IntoIterator>::Item> {
    v.into_iter().next()
}

fn main() {
    println!("{:?}", first(vec![5, 6]));
}
```

`<Vec<i32> as IntoIterator>::Item` 是「`Vec<i32>` 作為 `IntoIterator` 時的 `Item`」，也就是 `i32`。平常不會這樣繞圈子，但在泛型和編譯器的訊息裡常常會看到。

看到 `<A as B>::c`，就唸成「把 A 當作 B，用它的 c」。

## 重點整理

- 方法呼叫也能寫成 `Trait::method(&值)`。
- `<型別 as Trait>::名稱` 最完整，用來分辨同名的東西。
- 沒有 `self` 的關聯函數和 associated type，比較常需要完整的寫法。
