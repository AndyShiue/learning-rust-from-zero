# 泛型 `impl`

## 本集目標

替泛型型別加上方法。

## 正文

```rust,editable
#[derive(Debug)]
struct Pair<T> {
    first: T,
    second: T,
}

impl<T> Pair<T> {
    fn new(first: T, second: T) -> Self {
        Self { first, second }
    }

    fn first(&self) -> &T {
        &self.first
    }

    fn swap(self) -> Self {
        Self { first: self.second, second: self.first }
    }
}

fn main() {
    let p = Pair::new("左", "右").swap();
    println!("{:?} {}", p, p.first());
}
```

第一次看到 `impl<T> Pair<T>`，會覺得 `<T>` 寫了兩次很奇怪。它們的工作不同：

- `impl<T>`：**宣告**。「接下來有一個型別參數叫 `T`。」
- `Pair<T>`：**使用**。「我要替 `Pair<T>` 加上方法。」

合起來讀：「對於任何型別 `T`，替 `Pair<T>` 加上這些方法。」

### 為什麼一定要宣告？

因為也可以只替某一種 `Pair` 加方法：

```rust,editable
struct Pair<T> {
    first: T,
    second: T,
}

impl Pair<i32> {
    fn sum(&self) -> i32 {
        self.first + self.second
    }
}

fn main() {
    println!("{}", Pair { first: 3, second: 4 }.sum()); // 7
}
```

`impl Pair<i32>` 沒有宣告任何參數，因為 `i32` 是真實存在的型別。這樣只有 `Pair<i32>` 有 `sum`，`Pair<&str>` 沒有。

如果寫成 `impl Pair<T>` 卻沒有宣告，Rust 會以為 `T` 是某個真的叫做 `T` 的型別，然後說找不到。

替泛型型別實作 `trait` 也一樣：`impl<T> 某trait for Pair<T> { ... }`。

## 重點整理

- `impl<T> Pair<T>`：前面的 `<T>` 是宣告，後面的是使用。
- `impl Pair<i32>` 只替這一種型別加方法。
- 實作 `trait` 時寫 `impl<T> 某trait for Pair<T>`。
